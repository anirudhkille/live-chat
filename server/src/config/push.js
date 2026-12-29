import { sendNotification, setVapidDetails } from "web-push";
import { env } from "./env.config.js";
import { logger } from "./logger.js";

try {
  setVapidDetails(
    env.VAPID_SUBJECT,
    env.VAPID_PUBLIC_KEY,
    env.VAPID_PRIVATE_KEY,
  );
  logger.info("Web Push initialized");
} catch (error) {
  logger.warn(
    { err: error.message },
    "Web Push not initialized (invalid VAPID keys)",
  );
}

export const webpush = { sendNotification };
