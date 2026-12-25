import { redis } from "../config/redis.js";
import { logger } from "../config/logger.js";

const IDEMPOTENCY_TTL_SECONDS = 60 * 60;

export const idempotency = () => (req, res, next) => {
  const key = req.get("Idempotency-Key");
  if (!key || typeof key !== "string" || key.length > 255) {
    return next();
  }

  const userId = req.user?._id ?? req.user?.id ?? "anon";
  const redisKey = `idempotency:${userId}:${key}`;

  redis
    .get(redisKey)
    .then((cached) => {
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          res.status(parsed.status).json(parsed.body);
          return;
        } catch (error) {
          logger.warn(
            { err: error.message },
            "Invalid idempotency cache entry",
          );
        }
      }

      const originalJson = res.json.bind(res);
      res.json = (body) => {
        const status = res.statusCode;
        if (status >= 200 && status < 300) {
          redis
            .set(
              redisKey,
              JSON.stringify({ status, body }),
              "EX",
              IDEMPOTENCY_TTL_SECONDS,
            )
            .catch((error) =>
              logger.error(
                { err: error.message },
                "Failed to store idempotency result",
              ),
            );
        }
        return originalJson(body);
      };

      next();
    })
    .catch((error) => {
      logger.error({ err: error.message }, "Idempotency lookup failed");
      next();
    });
};
