import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import {
  getAttachmentUploadUrl,
  confirmAttachmentUpload,
} from "./attachment.controller.js";
import { validate } from "../../middleware/validate.middleware.js";
import { rateLimit } from "../../middleware/rateLimit.middleware.js";
import {
  attachmentUrlSchema,
  attachmentConfirmSchema,
} from "./attachment.schema.js";

const router = Router();

router.use(authenticate);

router.post("/", validate(attachmentConfirmSchema), confirmAttachmentUpload);
router.post(
  "/upload-url",
  rateLimit({ windowMs: 60 * 1000, max: 20, keyPrefix: "attachment-upload" }),
  validate(attachmentUrlSchema),
  getAttachmentUploadUrl,
);

export default router;
