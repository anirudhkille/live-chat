import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import {
  searchUser,
  getAvatarUploadUrl,
  confirmAvatarUpload,
  getWallpaperUploadUrl,
  confirmWallpaperUpload,
  getPreferences,
  updatePreferences,
} from "./user.controller.js";
import { validate } from "../../middleware/validate.middleware.js";
import { rateLimit } from "../../middleware/rateLimit.middleware.js";
import {
  avatarUrlSchema,
  avatarConfirmSchema,
  wallpaperUrlSchema,
  wallpaperConfirmSchema,
  updatePreferencesSchema,
} from "./user.schema.js";

const router = Router();

router.use(authenticate);

router.get(
  "/search",
  rateLimit({ windowMs: 60 * 1000, max: 30, keyPrefix: "user-search" }),
  searchUser,
);
router.get("/me/preferences", getPreferences);
router.patch(
  "/me/preferences",
  validate(updatePreferencesSchema),
  updatePreferences,
);
router.post("/me/avatar-url", validate(avatarUrlSchema), getAvatarUploadUrl);
router.post("/me/avatar", validate(avatarConfirmSchema), confirmAvatarUpload);
router.post(
  "/me/wallpaper-url",
  validate(wallpaperUrlSchema),
  getWallpaperUploadUrl,
);
router.post(
  "/me/wallpaper",
  validate(wallpaperConfirmSchema),
  confirmWallpaperUpload,
);

export default router;
