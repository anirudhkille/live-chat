import { redis } from "../config/redis.js";
import { logger } from "../config/logger.js";

const buckets = new Map();

let lastStoreWarningAt = 0;

const consumeFromRedis = `
local count = redis.call("INCR", KEYS[1])
if count == 1 then
  redis.call("PEXPIRE", KEYS[1], ARGV[1])
end
return count
`;

const reject = (res) => {
  return res.status(429).json({
    success: false,
    message: "Too many requests, please try again later",
  });
};

const consumeFromMemory = (key, windowMs, max) => {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  bucket.count += 1;
  return bucket.count <= max;
};

const identifierFor = (req) => {
  return req.user?.id ? `user:${req.user.id}` : `ip:${req.ip ?? "unknown"}`;
};

export const rateLimit = ({ windowMs, max, keyPrefix }) => {
  return async (req, res, next) => {
    const key = `rate:${keyPrefix}:${identifierFor(req)}`;

    if (redis.status === "ready") {
      try {
        const count = await redis.eval(consumeFromRedis, 1, key, windowMs);
        if (count > max) {
          return reject(res);
        }
        return next();
      } catch (error) {
        const now = Date.now();
        if (now - lastStoreWarningAt > 60 * 1000) {
          lastStoreWarningAt = now;
          logger.warn(
            { err: error.message, key },
            "Rate limit store unavailable, using in-memory fallback",
          );
        }
      }
    }

    if (!consumeFromMemory(key, windowMs, max)) {
      return reject(res);
    }

    return next();
  };
};

setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}, 60 * 1000).unref();
