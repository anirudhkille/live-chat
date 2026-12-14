const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const SITE_URL = (
  configuredSiteUrl || "https://live-chat.anirudhkille.com"
).replace(/\/+$/, "");

export const SITE_NAME = "Live Chat";

export const SITE_DESCRIPTION =
  "Fast, private messaging with real-time delivery, read receipts, group chats, voice and video calls, and end-to-end encryption.";
