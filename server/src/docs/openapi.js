/**
 * OpenAPI 3 description of the Live Chat REST API.
 *
 * Served by Swagger UI at /api/docs and as raw JSON at /api/docs.json.
 * Keep it in sync with the route files under src/modules/<module>/<module>.route.js.
 */

const json = (schema) => ({ "application/json": { schema } });

const envelope = (data) => ({
  allOf: [
    { $ref: "#/components/schemas/ApiResponse" },
    {
      type: "object",
      properties: {
        data: data ?? { type: "object", additionalProperties: true },
      },
    },
  ],
});

const ok = (description, data) => ({
  description,
  content: json(envelope(data)),
});

const err = (description) => ({
  description,
  content: json({ $ref: "#/components/schemas/ErrorResponse" }),
});

const commonErrors = {
  400: err("Invalid request or validation error"),
  401: err("Missing, invalid or expired access token"),
  403: err("Authenticated but not allowed to perform this action"),
  404: err("Resource not found"),
  429: err("Rate limit exceeded"),
};

const bearerAuth = [{ bearerAuth: [] }];

const redirect = (description, locationExample) => ({
  description,
  headers: {
    Location: {
      description: "Redirect target",
      schema: { type: "string", example: locationExample },
    },
  },
});

const body = (schema) => ({ required: true, content: json(schema) });

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Live Chat API",
    version: "1.0.0",
    description:
      "REST API for the Live Chat application. Every response uses the envelope " +
      "`{ success, message, data }`. Authenticated routes expect an access token in " +
      "the `Authorization: Bearer <token>` header. Web clients receive the refresh " +
      "token as an httpOnly cookie; native clients pass it in the request body.",
  },
  servers: [
    {
      url: "/api",
      description: "Current host (all paths are relative to /api)",
    },
    {
      url: "http://localhost:8080/api",
      description: "Local development",
    },
  ],
  tags: [
    { name: "Health", description: "Service liveness" },
    { name: "Auth", description: "OTP and Google login, tokens and profile" },
    { name: "Users", description: "User search, preferences and uploads" },
    { name: "Conversations", description: "Direct conversations and groups" },
    { name: "Messages", description: "Messages, reactions and read receipts" },
    { name: "Attachments", description: "Message attachment uploads" },
    { name: "Calls", description: "Call history" },
    { name: "Push", description: "Web push and Expo push registration" },
    { name: "User Keys", description: "End-to-end encryption key bundles" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Access token returned by the login/refresh endpoints.",
      },
      refreshCookie: {
        type: "apiKey",
        in: "cookie",
        name: "refreshToken",
        description:
          "httpOnly refresh token cookie set for web clients. Native clients send the refresh token in the request body instead.",
      },
    },
    parameters: {
      ConversationId: {
        name: "id",
        in: "path",
        required: true,
        description: "Conversation id",
        schema: { type: "string" },
        example: "cmclxk2f10000qwer5d7a8b9c",
      },
      MessageId: {
        name: "messageId",
        in: "path",
        required: true,
        description: "Message id",
        schema: { type: "string" },
        example: "cmclxk2f10000qwer5d7a8b9c",
      },
      UserId: {
        name: "userId",
        in: "path",
        required: true,
        description: "Participant user id",
        schema: { type: "string" },
        example: "cmclxk2f10000qwer5d7a8b9c",
      },
      PeerId: {
        name: "peerId",
        in: "path",
        required: true,
        description: "Peer user id",
        schema: { type: "string" },
        example: "cmclxk2f10000qwer5d7a8b9c",
      },
    },
    schemas: {
      ApiResponse: {
        type: "object",
        description: "Standard response envelope",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string", example: "Success" },
          data: { type: "object", additionalProperties: true },
        },
        required: ["success", "message"],
      },
      ErrorResponse: {
        type: "object",
        description:
          "Error response, using the same envelope with success false",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Not authorized, no token" },
          data: { type: "object", example: {} },
        },
        required: ["success", "message"],
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string", nullable: true },
          email: { type: "string", format: "email" },
          avatar: { type: "string", nullable: true },
          isOnline: { type: "boolean" },
          lastOnlineAt: { type: "string", format: "date-time", nullable: true },
        },
      },
      UserSummary: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string", nullable: true },
          avatar: { type: "string", nullable: true },
        },
      },
      Session: {
        type: "object",
        description:
          "Login result. The refresh token is only included for native clients; web clients receive it as an httpOnly cookie.",
        properties: {
          user: { $ref: "#/components/schemas/User" },
          accessToken: { type: "string" },
          refreshToken: {
            type: "string",
            description: "Only returned to native clients",
          },
        },
        required: ["user", "accessToken"],
      },
      Preferences: {
        type: "object",
        properties: {
          showOnline: { type: "boolean" },
          readReceipts: { type: "boolean" },
          profileVisible: { type: "boolean" },
          phoneVisible: { type: "boolean" },
          typingIndicators: { type: "boolean" },
          pushNotifications: { type: "boolean" },
          chatWallpaperUrl: { type: "string", nullable: true },
          chatWallpaperColor: { type: "string", nullable: true },
        },
      },
      GroupParticipant: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string", nullable: true },
          avatar: { type: "string", nullable: true },
          role: { type: "string", enum: ["admin", "member"] },
        },
      },
      MessagePreview: {
        type: "object",
        description: "Masked preview of the last message in a conversation",
        properties: {
          id: { type: "string" },
          content: {
            type: "string",
            nullable: true,
            description: "null when the message is deleted or encrypted",
          },
          createdAt: { type: "string", format: "date-time" },
          sender: {
            allOf: [{ $ref: "#/components/schemas/UserSummary" }],
            nullable: true,
          },
        },
      },
      Conversation: {
        type: "object",
        properties: {
          id: { type: "string" },
          isGroup: { type: "boolean" },
          name: { type: "string", nullable: true },
          photoUrl: { type: "string", nullable: true },
          email: { type: "string", nullable: true },
          otherUserId: { type: "string", nullable: true },
          isOnline: { type: "boolean", nullable: true },
          lastOnlineAt: { type: "string", format: "date-time", nullable: true },
          currentUserRole: { type: "string", nullable: true },
          unreadCount: { type: "integer" },
          participants: {
            type: "array",
            items: { $ref: "#/components/schemas/GroupParticipant" },
          },
          lastMessage: {
            allOf: [{ $ref: "#/components/schemas/MessagePreview" }],
            nullable: true,
          },
        },
      },
      CipherMeta: {
        type: "object",
        description:
          "Opaque end-to-end encryption metadata. Known fields are listed; extra fields are allowed.",
        additionalProperties: true,
        properties: {
          version: { type: "integer", example: 1 },
          iv: { type: "string" },
          mode: { type: "string", example: "group" },
          entries: {
            type: "object",
            additionalProperties: {
              type: "object",
              properties: {
                iv: { type: "string" },
                content: { type: "string" },
              },
            },
          },
          salt: { type: "string" },
          publicKey: { type: "string" },
        },
      },
      ReplyPreview: {
        type: "object",
        properties: {
          id: { type: "string" },
          senderId: { type: "string" },
          senderName: { type: "string", nullable: true },
          content: { type: "string", nullable: true },
          deleted: { type: "boolean" },
          encrypted: { type: "boolean" },
          preview: { type: "string", nullable: true },
        },
      },
      Reaction: {
        type: "object",
        properties: {
          id: { type: "string" },
          emoji: { type: "string", example: "👍" },
          userId: { type: "string" },
          user: {
            type: "object",
            properties: {
              id: { type: "string" },
              name: { type: "string", nullable: true },
            },
          },
        },
      },
      Attachment: {
        type: "object",
        properties: {
          id: { type: "string" },
          url: { type: "string" },
          type: { type: "string", enum: ["IMAGE", "VIDEO", "AUDIO", "FILE"] },
          fileName: { type: "string" },
          fileSize: { type: "integer" },
          width: { type: "integer", nullable: true },
          height: { type: "integer", nullable: true },
          duration: { type: "string", nullable: true },
          thumbnailUrl: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Message: {
        type: "object",
        properties: {
          id: { type: "string" },
          content: { type: "string", nullable: true },
          cipherMeta: {
            allOf: [{ $ref: "#/components/schemas/CipherMeta" }],
            nullable: true,
          },
          deletedAt: { type: "string", format: "date-time", nullable: true },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          senderId: { type: "string" },
          conversationId: { type: "string" },
          readAt: { type: "string", format: "date-time", nullable: true },
          sender: {
            allOf: [{ $ref: "#/components/schemas/UserSummary" }],
            nullable: true,
          },
          attachments: {
            type: "array",
            items: { $ref: "#/components/schemas/Attachment" },
          },
          reactions: {
            type: "array",
            items: { $ref: "#/components/schemas/Reaction" },
          },
          replyTo: {
            allOf: [{ $ref: "#/components/schemas/ReplyPreview" }],
            nullable: true,
          },
        },
      },
      ConversationWithMessages: {
        type: "object",
        properties: {
          conversation: { $ref: "#/components/schemas/Conversation" },
          messages: {
            type: "array",
            items: { $ref: "#/components/schemas/Message" },
          },
          nextCursor: { type: "string", nullable: true },
        },
      },
      ReadResult: {
        type: "object",
        properties: {
          conversationId: { type: "string" },
          updatedCount: { type: "integer" },
          readReceipts: {
            type: "boolean",
            description: "false when the user has disabled read receipts",
          },
        },
      },
      CallLogUser: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string", nullable: true },
          avatar: { type: "string", nullable: true },
        },
      },
      CallLog: {
        type: "object",
        properties: {
          id: { type: "string" },
          callId: { type: "string" },
          type: { type: "string", enum: ["voice", "video"] },
          status: { type: "string", enum: ["completed", "missed", "declined"] },
          conversationId: { type: "string" },
          callerId: { type: "string" },
          calleeId: { type: "string" },
          caller: {
            allOf: [{ $ref: "#/components/schemas/CallLogUser" }],
            nullable: true,
          },
          callee: {
            allOf: [{ $ref: "#/components/schemas/CallLogUser" }],
            nullable: true,
          },
          durationSeconds: { type: "integer" },
          startedAt: { type: "string", format: "date-time" },
          answeredAt: { type: "string", format: "date-time", nullable: true },
          endedAt: { type: "string", format: "date-time" },
        },
      },
      UploadUrl: {
        type: "object",
        properties: {
          uploadUrl: {
            type: "string",
            description:
              "Presigned URL; PUT the file bytes here (valid 5 minutes)",
          },
          key: {
            type: "string",
            description: "Object key to confirm the upload",
          },
        },
      },
      UserKeyBundle: {
        type: "object",
        properties: {
          hasKey: { type: "boolean" },
          publicKey: { type: "string", nullable: true },
          recoveryBlob: {
            type: "object",
            nullable: true,
            additionalProperties: true,
          },
        },
      },
      PushSubscription: {
        type: "object",
        properties: {
          id: { type: "string" },
          endpoint: { type: "string", format: "uri" },
          keys: {
            type: "object",
            properties: {
              p256dh: { type: "string" },
              auth: { type: "string" },
            },
          },
          userId: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      ExpoPushToken: {
        type: "object",
        properties: {
          id: { type: "string" },
          token: { type: "string" },
          userId: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      SendLoginOtpRequest: {
        type: "object",
        required: ["email"],
        properties: { email: { type: "string", format: "email" } },
      },
      VerifyLoginOtpRequest: {
        type: "object",
        required: ["email", "otp"],
        properties: {
          email: { type: "string", format: "email" },
          otp: { type: "string", pattern: "^\\d{6}$", example: "123456" },
          client: { type: "string", maxLength: 32, example: "mobile" },
        },
      },
      RefreshTokenRequest: {
        type: "object",
        properties: {
          refreshToken: { type: "string", maxLength: 4096 },
          client: { type: "string", maxLength: 32 },
        },
      },
      LogoutRequest: {
        type: "object",
        properties: {
          refreshToken: { type: "string", maxLength: 4096 },
          client: { type: "string", maxLength: 32 },
        },
      },
      UpdateProfileRequest: {
        type: "object",
        required: ["name"],
        properties: { name: { type: "string", minLength: 1, maxLength: 100 } },
      },
      GoogleMobileLoginRequest: {
        type: "object",
        required: ["idToken"],
        properties: {
          idToken: { type: "string", maxLength: 4096 },
          client: { type: "string", maxLength: 32 },
        },
      },
      GoogleExchangeRequest: {
        type: "object",
        required: ["code"],
        properties: {
          code: { type: "string", maxLength: 512 },
          client: { type: "string", maxLength: 32 },
        },
      },
      UpdatePreferencesRequest: {
        type: "object",
        properties: {
          showOnline: { type: "boolean" },
          readReceipts: { type: "boolean" },
          profileVisible: { type: "boolean" },
          phoneVisible: { type: "boolean" },
          typingIndicators: { type: "boolean" },
          pushNotifications: { type: "boolean" },
          chatWallpaperUrl: { type: "string", nullable: true },
          chatWallpaperColor: {
            type: "string",
            nullable: true,
            pattern: "^#[0-9a-fA-F]{6}$",
            example: "#1a1a1a",
          },
        },
      },
      ContentTypeRequest: {
        type: "object",
        required: ["contentType"],
        properties: {
          contentType: {
            type: "string",
            example: "image/jpeg",
            description: "MIME type of the file to upload",
          },
        },
      },
      KeyConfirmRequest: {
        type: "object",
        required: ["key"],
        properties: {
          key: {
            type: "string",
            maxLength: 512,
            description: "Object key from the upload-url response",
          },
        },
      },
      CreateConversationRequest: {
        type: "object",
        required: ["userId"],
        properties: {
          userId: { type: "string", description: "Peer user id" },
        },
      },
      CreateGroupRequest: {
        type: "object",
        required: ["name", "participantIds"],
        properties: {
          name: { type: "string", minLength: 1, maxLength: 100 },
          participantIds: {
            type: "array",
            items: { type: "string" },
            minItems: 2,
            maxItems: 256,
          },
          photoKey: { type: "string", maxLength: 512 },
        },
      },
      UpdateGroupRequest: {
        type: "object",
        properties: {
          name: { type: "string", minLength: 1, maxLength: 100 },
          photoKey: { type: "string", maxLength: 512 },
        },
      },
      AddParticipantsRequest: {
        type: "object",
        required: ["participantIds"],
        properties: {
          participantIds: {
            type: "array",
            items: { type: "string" },
            minItems: 1,
            maxItems: 256,
          },
        },
      },
      SendMessageRequest: {
        type: "object",
        description:
          "At least one of content or attachmentIds is required. Encrypted messages carry cipherMeta.",
        properties: {
          content: { type: "string", maxLength: 4000 },
          cipherMeta: { $ref: "#/components/schemas/CipherMeta" },
          attachmentIds: {
            type: "array",
            items: { type: "string" },
            maxItems: 10,
          },
          replyToId: { type: "string" },
        },
      },
      UpdateMessageRequest: {
        type: "object",
        required: ["content"],
        properties: {
          content: { type: "string", minLength: 1, maxLength: 4000 },
          cipherMeta: { $ref: "#/components/schemas/CipherMeta" },
        },
      },
      ReactionRequest: {
        type: "object",
        required: ["emoji"],
        properties: { emoji: { type: "string", minLength: 1, maxLength: 16 } },
      },
      AttachmentUploadUrlRequest: {
        type: "object",
        required: ["contentType", "fileName", "fileSize"],
        properties: {
          contentType: {
            type: "string",
            example: "image/jpeg",
            description:
              "One of image/jpeg, image/png, image/webp, audio/webm, audio/ogg, audio/mpeg, audio/mp4, audio/wav, audio/aac",
          },
          fileName: { type: "string", maxLength: 255 },
          fileSize: { type: "integer", minimum: 1, example: 1048576 },
        },
      },
      AttachmentConfirmRequest: {
        type: "object",
        required: ["key", "contentType", "fileName", "fileSize"],
        properties: {
          key: { type: "string", maxLength: 512 },
          contentType: { type: "string" },
          fileName: { type: "string", maxLength: 255 },
          fileSize: { type: "integer", minimum: 1 },
          width: { type: "integer" },
          height: { type: "integer" },
          duration: { type: "string" },
        },
      },
      PushSubscribeRequest: {
        type: "object",
        required: ["endpoint", "keys"],
        properties: {
          endpoint: { type: "string", format: "uri" },
          keys: {
            type: "object",
            required: ["p256dh", "auth"],
            properties: {
              p256dh: { type: "string" },
              auth: { type: "string" },
            },
          },
        },
      },
      PushUnsubscribeRequest: {
        type: "object",
        required: ["endpoint"],
        properties: { endpoint: { type: "string", format: "uri" } },
      },
      ExpoTokenRequest: {
        type: "object",
        required: ["token"],
        properties: { token: { type: "string" } },
      },
      SaveUserKeyRequest: {
        type: "object",
        required: ["publicKey"],
        properties: {
          publicKey: { type: "string", maxLength: 2048 },
          recoveryBlob: {
            type: "object",
            additionalProperties: true,
            description: "Encrypted key recovery blob; must contain a salt",
          },
        },
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "API health check",
        security: [],
        responses: {
          200: ok("API is running", {
            type: "object",
            properties: {
              uptime: { type: "number", example: 42.5 },
              timeStamp: { type: "integer", example: 1766400000000 },
            },
          }),
        },
      },
    },

    "/ready": {
      get: {
        tags: ["Health"],
        summary: "Readiness check",
        description: "Checks database and Redis connectivity.",
        security: [],
        responses: {
          200: ok("Service ready", {
            type: "object",
            properties: {
              database: { type: "boolean" },
              redis: { type: "boolean" },
              uptime: { type: "number" },
              timeStamp: { type: "integer" },
            },
          }),
          503: err("Service not ready"),
        },
      },
    },
    "/auth/send-login-otp": {
      post: {
        tags: ["Auth"],
        summary: "Send a login OTP by email",
        description:
          "Creates the user if the email is unknown and emails a 6-digit OTP. Limited to 5 requests per minute.",
        security: [],
        requestBody: body({ $ref: "#/components/schemas/SendLoginOtpRequest" }),
        responses: {
          200: ok("OTP sent", { type: "object" }),
          400: err("Invalid email"),
          429: err("Rate limit exceeded"),
        },
      },
    },
    "/auth/verify-login-otp": {
      post: {
        tags: ["Auth"],
        summary: "Verify a login OTP",
        description:
          "Returns the user and an access token. Web clients also receive an httpOnly refreshToken cookie; native clients get the refresh token in the body. Limited to 10 requests per minute.",
        security: [],
        requestBody: body({
          $ref: "#/components/schemas/VerifyLoginOtpRequest",
        }),
        responses: {
          200: ok("Logged in successfully", {
            $ref: "#/components/schemas/Session",
          }),
          400: err("Invalid email or OTP format"),
          401: err("Invalid or expired OTP"),
          429: err("Rate limit exceeded"),
        },
      },
    },
    "/auth/refresh": {
      get: {
        tags: ["Auth"],
        summary: "Refresh an access token (web cookie flow)",
        description:
          "Rotates the refresh token read from the httpOnly cookie (or an Authorization bearer header) and returns a new access token. The rotated refresh token is set back on the cookie.",
        security: [{ refreshCookie: [] }, { bearerAuth: [] }],
        responses: {
          200: ok("Token refreshed", {
            type: "object",
            properties: {
              accessToken: { type: "string" },
              refreshToken: { type: "string" },
            },
          }),
          401: err("Missing, invalid or expired refresh token"),
          429: err("Rate limit exceeded"),
        },
      },
      post: {
        tags: ["Auth"],
        summary: "Refresh an access token (native body flow)",
        description:
          "Rotates the refresh token from the request body and returns both the new access token and refresh token. Limited to 30 requests per minute.",
        security: [],
        requestBody: {
          required: false,
          content: json({ $ref: "#/components/schemas/RefreshTokenRequest" }),
        },
        responses: {
          200: ok("Token refreshed", {
            type: "object",
            properties: {
              accessToken: { type: "string" },
              refreshToken: { type: "string" },
            },
          }),
          401: err("Missing, invalid or expired refresh token"),
          429: err("Rate limit exceeded"),
        },
      },
    },
    "/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Log out",
        description:
          "Revokes the refresh token and clears the refresh and OAuth state cookies.",
        security: [],
        requestBody: {
          required: false,
          content: json({ $ref: "#/components/schemas/LogoutRequest" }),
        },
        responses: {
          200: ok("Logout successfully", { type: "object" }),
          429: err("Rate limit exceeded"),
        },
      },
    },
    "/auth/profile": {
      patch: {
        tags: ["Auth"],
        summary: "Update the current user's profile",
        security: bearerAuth,
        requestBody: body({
          $ref: "#/components/schemas/UpdateProfileRequest",
        }),
        responses: {
          200: ok("Profile updated", {
            type: "object",
            properties: { user: { $ref: "#/components/schemas/User" } },
          }),
          ...commonErrors,
        },
      },
    },
    "/auth/google/mobile": {
      post: {
        tags: ["Auth"],
        summary: "Google sign-in for native clients",
        description:
          "Exchanges a Google ID token for a session. Limited to 10 requests per minute.",
        security: [],
        requestBody: body({
          $ref: "#/components/schemas/GoogleMobileLoginRequest",
        }),
        responses: {
          200: ok("Logged in successfully", {
            $ref: "#/components/schemas/Session",
          }),
          400: err("Invalid body"),
          401: err("Invalid Google token"),
          429: err("Rate limit exceeded"),
        },
      },
    },
    "/auth/google/exchange": {
      post: {
        tags: ["Auth"],
        summary: "Exchange a short-lived OAuth code for a session",
        description:
          "The OAuth callback redirects with a one-time code (valid 60 seconds); this endpoint exchanges it for tokens. Limited to 10 requests per minute.",
        security: [],
        requestBody: body({
          $ref: "#/components/schemas/GoogleExchangeRequest",
        }),
        responses: {
          200: ok("Logged in successfully", {
            $ref: "#/components/schemas/Session",
          }),
          400: err("Invalid body"),
          401: err("Invalid or expired authorization code"),
          429: err("Rate limit exceeded"),
        },
      },
    },
    "/auth/google": {
      get: {
        tags: ["Auth"],
        summary: "Start Google OAuth",
        description:
          "Redirects to Google. An optional redirect target must match the configured client origin or the mobile deep link.",
        security: [],
        parameters: [
          {
            name: "redirect",
            in: "query",
            required: false,
            description:
              "Allowed post-login redirect (web origin or livechat://auth/callback)",
            schema: { type: "string" },
            example: "http://localhost:3000",
          },
        ],
        responses: {
          302: redirect(
            "Redirect to Google's consent screen",
            "https://accounts.google.com/o/oauth2/v2/auth?...",
          ),
          429: err("Rate limit exceeded"),
        },
      },
    },
    "/auth/google/callback": {
      get: {
        tags: ["Auth"],
        summary: "Google OAuth callback",
        description:
          "Validates the OAuth state, sets the refresh cookie and redirects to the client (or the mobile deep link) with a one-time exchange code. On failure it redirects to the login page with `error=google_auth_failed`.",
        security: [],
        parameters: [
          {
            name: "state",
            in: "query",
            required: false,
            schema: { type: "string" },
          },
          {
            name: "code",
            in: "query",
            required: false,
            schema: { type: "string" },
          },
        ],
        responses: {
          302: redirect(
            "Redirect to the client or mobile app with an exchange code, or to the login page on failure",
            "http://localhost:3000/auth/callback?code=...",
          ),
          429: err("Rate limit exceeded"),
        },
      },
    },

    "/user/search": {
      get: {
        tags: ["Users"],
        summary: "Search users by name or email",
        description:
          "Requires at least 3 characters. Excludes the current user and users who hid their profile. Limited to 30 requests per minute.",
        security: bearerAuth,
        parameters: [
          {
            name: "search",
            in: "query",
            required: true,
            description: "Search query (min 3 characters)",
            schema: { type: "string", minLength: 3 },
            example: "ani",
          },
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, default: 1 },
          },
          {
            name: "limit",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 10 },
          },
        ],
        responses: {
          200: ok("User fetched successfully", {
            type: "array",
            items: { $ref: "#/components/schemas/UserSummary" },
          }),
          ...commonErrors,
        },
      },
    },
    "/user/me/preferences": {
      get: {
        tags: ["Users"],
        summary: "Get the current user's preferences",
        security: bearerAuth,
        responses: {
          200: ok("Preferences fetched successfully", {
            $ref: "#/components/schemas/Preferences",
          }),
          ...commonErrors,
        },
      },
      patch: {
        tags: ["Users"],
        summary: "Update the current user's preferences",
        security: bearerAuth,
        requestBody: body({
          $ref: "#/components/schemas/UpdatePreferencesRequest",
        }),
        responses: {
          200: ok("Preferences updated successfully", {
            $ref: "#/components/schemas/Preferences",
          }),
          ...commonErrors,
        },
      },
    },
    "/user/me/avatar-url": {
      post: {
        tags: ["Users"],
        summary: "Get a presigned URL for an avatar upload",
        description: "Allows image/jpeg, image/png and image/webp.",
        security: bearerAuth,
        requestBody: body({
          $ref: "#/components/schemas/ContentTypeRequest",
        }),
        responses: {
          200: ok("User avatar upload url generated successfully", {
            $ref: "#/components/schemas/UploadUrl",
          }),
          ...commonErrors,
        },
      },
    },
    "/user/me/avatar": {
      post: {
        tags: ["Users"],
        summary: "Confirm an avatar upload",
        security: bearerAuth,
        requestBody: body({ $ref: "#/components/schemas/KeyConfirmRequest" }),
        responses: {
          200: ok("Avatar saved successfully", {
            $ref: "#/components/schemas/User",
          }),
          ...commonErrors,
        },
      },
    },
    "/user/me/wallpaper-url": {
      post: {
        tags: ["Users"],
        summary: "Get a presigned URL for a chat wallpaper upload",
        security: bearerAuth,
        requestBody: body({
          $ref: "#/components/schemas/ContentTypeRequest",
        }),
        responses: {
          200: ok("Wallpaper upload url generated successfully", {
            $ref: "#/components/schemas/UploadUrl",
          }),
          ...commonErrors,
        },
      },
    },
    "/user/me/wallpaper": {
      post: {
        tags: ["Users"],
        summary: "Confirm a chat wallpaper upload",
        security: bearerAuth,
        requestBody: body({ $ref: "#/components/schemas/KeyConfirmRequest" }),
        responses: {
          200: ok("Wallpaper saved successfully", {
            $ref: "#/components/schemas/User",
          }),
          ...commonErrors,
        },
      },
    },

    "/conversation": {
      post: {
        tags: ["Conversations"],
        summary: "Create or get a direct conversation",
        security: bearerAuth,
        requestBody: body({
          $ref: "#/components/schemas/CreateConversationRequest",
        }),
        responses: {
          200: ok("Conversation created or fetched", {
            $ref: "#/components/schemas/Conversation",
          }),
          ...commonErrors,
        },
      },
      get: {
        tags: ["Conversations"],
        summary: "List the current user's conversations",
        security: bearerAuth,
        responses: {
          200: ok("Conversation fetched successfully", {
            type: "array",
            items: { $ref: "#/components/schemas/Conversation" },
          }),
          ...commonErrors,
        },
      },
    },
    "/conversation/group": {
      post: {
        tags: ["Conversations"],
        summary: "Create a group",
        security: bearerAuth,
        requestBody: body({ $ref: "#/components/schemas/CreateGroupRequest" }),
        responses: {
          201: ok("Group created successfully", {
            $ref: "#/components/schemas/Conversation",
          }),
          ...commonErrors,
        },
      },
    },
    "/conversation/group/photo-url": {
      post: {
        tags: ["Conversations"],
        summary: "Get a presigned URL for a group photo upload",
        security: bearerAuth,
        requestBody: body({ $ref: "#/components/schemas/ContentTypeRequest" }),
        responses: {
          200: ok("Group photo upload url generated", {
            $ref: "#/components/schemas/UploadUrl",
          }),
          ...commonErrors,
        },
      },
    },
    "/conversation/{id}": {
      get: {
        tags: ["Conversations"],
        summary: "Get a conversation",
        security: bearerAuth,
        parameters: [{ $ref: "#/components/parameters/ConversationId" }],
        responses: {
          200: ok("Conversation fetched successfully", {
            $ref: "#/components/schemas/Conversation",
          }),
          ...commonErrors,
        },
      },
      patch: {
        tags: ["Conversations"],
        summary: "Update a group",
        description: "Admin only.",
        security: bearerAuth,
        parameters: [{ $ref: "#/components/parameters/ConversationId" }],
        requestBody: body({ $ref: "#/components/schemas/UpdateGroupRequest" }),
        responses: {
          200: ok("Group updated successfully", {
            $ref: "#/components/schemas/Conversation",
          }),
          ...commonErrors,
        },
      },
      delete: {
        tags: ["Conversations"],
        summary: "Delete a group",
        description: "Admin only.",
        security: bearerAuth,
        parameters: [{ $ref: "#/components/parameters/ConversationId" }],
        responses: {
          200: ok("Group deleted successfully", {
            type: "object",
            properties: { deleted: { type: "boolean", example: true } },
          }),
          ...commonErrors,
        },
      },
    },
    "/conversation/{id}/with-messages": {
      get: {
        tags: ["Conversations"],
        summary: "Get a conversation with its latest messages",
        security: bearerAuth,
        parameters: [
          { $ref: "#/components/parameters/ConversationId" },
          {
            name: "limit",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 30 },
          },
        ],
        responses: {
          200: ok("Conversation and messages fetched", {
            $ref: "#/components/schemas/ConversationWithMessages",
          }),
          ...commonErrors,
        },
      },
    },
    "/conversation/{id}/participants": {
      get: {
        tags: ["Conversations"],
        summary: "List group participants",
        security: bearerAuth,
        parameters: [{ $ref: "#/components/parameters/ConversationId" }],
        responses: {
          200: ok("Group members fetched successfully", {
            type: "array",
            items: { $ref: "#/components/schemas/GroupParticipant" },
          }),
          ...commonErrors,
        },
      },
      post: {
        tags: ["Conversations"],
        summary: "Add participants to a group",
        description: "Admin only.",
        security: bearerAuth,
        parameters: [{ $ref: "#/components/parameters/ConversationId" }],
        requestBody: body({
          $ref: "#/components/schemas/AddParticipantsRequest",
        }),
        responses: {
          200: ok("Members added to group", {
            type: "object",
            properties: {
              added: { type: "array", items: { type: "string" } },
              participants: {
                type: "array",
                items: { $ref: "#/components/schemas/GroupParticipant" },
              },
            },
          }),
          ...commonErrors,
        },
      },
    },
    "/conversation/{id}/participants/{userId}": {
      delete: {
        tags: ["Conversations"],
        summary: "Remove a participant from a group",
        description: "Admin only. You cannot remove yourself.",
        security: bearerAuth,
        parameters: [
          { $ref: "#/components/parameters/ConversationId" },
          { $ref: "#/components/parameters/UserId" },
        ],
        responses: {
          200: ok("Member removed from group", {
            type: "object",
            properties: { removed: { type: "string" } },
          }),
          ...commonErrors,
        },
      },
    },
    "/conversation/{id}/leave": {
      delete: {
        tags: ["Conversations"],
        summary: "Leave a group",
        description: "Deletes the group when the last member leaves.",
        security: bearerAuth,
        parameters: [{ $ref: "#/components/parameters/ConversationId" }],
        responses: {
          200: ok("Left group", {
            type: "object",
            properties: {
              left: { type: "boolean", example: true },
              deleted: {
                type: "boolean",
                description:
                  "true when the group was deleted because it became empty",
              },
            },
          }),
          ...commonErrors,
        },
      },
    },

    "/message/{conversationId}": {
      get: {
        tags: ["Messages"],
        summary: "List messages in a conversation",
        description:
          "Newest first. Pass `before` (the createdAt of the oldest message you have) to load the previous page.",
        security: bearerAuth,
        parameters: [
          {
            name: "conversationId",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
          {
            name: "before",
            in: "query",
            required: false,
            description: "ISO date cursor",
            schema: { type: "string", format: "date-time" },
          },
          {
            name: "limit",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 30 },
          },
        ],
        responses: {
          200: ok("Messages fetched", {
            type: "array",
            items: { $ref: "#/components/schemas/Message" },
          }),
          ...commonErrors,
        },
      },
      post: {
        tags: ["Messages"],
        summary: "Send a message",
        description: "Limited to 120 requests per minute.",
        security: bearerAuth,
        parameters: [
          {
            name: "conversationId",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: body({ $ref: "#/components/schemas/SendMessageRequest" }),
        responses: {
          200: ok("Messages sent successfully", {
            $ref: "#/components/schemas/Message",
          }),
          ...commonErrors,
        },
      },
    },
    "/message/{messageId}": {
      patch: {
        tags: ["Messages"],
        summary: "Edit a message",
        description:
          "Sender only. Encrypted messages must be re-encrypted: cipherMeta is required when the stored message has it.",
        security: bearerAuth,
        parameters: [{ $ref: "#/components/parameters/MessageId" }],
        requestBody: body({
          $ref: "#/components/schemas/UpdateMessageRequest",
        }),
        responses: {
          200: ok("Message updated", { $ref: "#/components/schemas/Message" }),
          ...commonErrors,
        },
      },
      delete: {
        tags: ["Messages"],
        summary: "Delete a message",
        description: "Sender only. The message is soft-deleted.",
        security: bearerAuth,
        parameters: [{ $ref: "#/components/parameters/MessageId" }],
        responses: {
          200: ok("Message deleted", { $ref: "#/components/schemas/Message" }),
          ...commonErrors,
        },
      },
    },
    "/message/read/{conversationId}": {
      post: {
        tags: ["Messages"],
        summary: "Mark messages as read",
        description:
          "Resets the unread counter for the user. Read receipts are skipped when the user disabled them.",
        security: bearerAuth,
        parameters: [
          {
            name: "conversationId",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          200: ok("Messages marked as read", {
            $ref: "#/components/schemas/ReadResult",
          }),
          ...commonErrors,
        },
      },
    },
    "/message/{messageId}/reactions": {
      post: {
        tags: ["Messages"],
        summary: "Toggle an emoji reaction",
        description:
          "Adds the reaction, or removes it (replacing it when a different emoji is sent).",
        security: bearerAuth,
        parameters: [{ $ref: "#/components/parameters/MessageId" }],
        requestBody: body({ $ref: "#/components/schemas/ReactionRequest" }),
        responses: {
          200: ok("Reaction updated", { $ref: "#/components/schemas/Message" }),
          ...commonErrors,
        },
      },
    },

    "/attachment/upload-url": {
      post: {
        tags: ["Attachments"],
        summary: "Get a presigned URL for an attachment upload",
        description:
          "Limited to 20 requests per minute. Max file size 5 MB; see the request schema for allowed types.",
        security: bearerAuth,
        requestBody: body({
          $ref: "#/components/schemas/AttachmentUploadUrlRequest",
        }),
        responses: {
          200: ok("Attachment upload url generated successfully", {
            $ref: "#/components/schemas/UploadUrl",
          }),
          ...commonErrors,
        },
      },
    },
    "/attachment": {
      post: {
        tags: ["Attachments"],
        summary: "Confirm an attachment upload",
        description:
          "Verifies the uploaded object in R2 (size and content type) and creates the attachment record.",
        security: bearerAuth,
        requestBody: body({
          $ref: "#/components/schemas/AttachmentConfirmRequest",
        }),
        responses: {
          200: ok("Attachment saved successfully", {
            $ref: "#/components/schemas/Attachment",
          }),
          ...commonErrors,
        },
      },
    },

    "/call": {
      get: {
        tags: ["Calls"],
        summary: "List the current user's call history",
        security: bearerAuth,
        parameters: [
          {
            name: "filter",
            in: "query",
            required: false,
            description: "Filter by call status; missed also includes declined",
            schema: {
              type: "string",
              enum: ["completed", "missed", "declined"],
            },
          },
        ],
        responses: {
          200: ok("Call logs fetched successfully", {
            type: "array",
            items: { $ref: "#/components/schemas/CallLog" },
          }),
          ...commonErrors,
        },
      },
    },

    "/push/vapid-key": {
      get: {
        tags: ["Push"],
        summary: "Get the VAPID public key",
        security: bearerAuth,
        responses: {
          200: ok("VAPID public key", {
            type: "object",
            properties: { publicKey: { type: "string" } },
          }),
          ...commonErrors,
        },
      },
    },
    "/push/subscribe": {
      post: {
        tags: ["Push"],
        summary: "Register a web push subscription",
        security: bearerAuth,
        requestBody: body({
          $ref: "#/components/schemas/PushSubscribeRequest",
        }),
        responses: {
          200: ok("Push subscription saved", {
            $ref: "#/components/schemas/PushSubscription",
          }),
          ...commonErrors,
        },
      },
    },
    "/push/unsubscribe": {
      post: {
        tags: ["Push"],
        summary: "Remove a web push subscription",
        security: bearerAuth,
        requestBody: body({
          $ref: "#/components/schemas/PushUnsubscribeRequest",
        }),
        responses: {
          200: ok("Push subscription removed", { type: "object" }),
          ...commonErrors,
        },
      },
    },
    "/push/expo-token": {
      post: {
        tags: ["Push"],
        summary: "Register an Expo push token",
        security: bearerAuth,
        requestBody: body({ $ref: "#/components/schemas/ExpoTokenRequest" }),
        responses: {
          200: ok("Expo push token saved", {
            $ref: "#/components/schemas/ExpoPushToken",
          }),
          ...commonErrors,
        },
      },
      delete: {
        tags: ["Push"],
        summary: "Remove an Expo push token",
        security: bearerAuth,
        requestBody: body({ $ref: "#/components/schemas/ExpoTokenRequest" }),
        responses: {
          200: ok("Expo push token removed", { type: "object" }),
          ...commonErrors,
        },
      },
    },

    "/user-key/me": {
      get: {
        tags: ["User Keys"],
        summary: "Get the current user's key bundle",
        security: bearerAuth,
        responses: {
          200: ok("Key fetched", {
            $ref: "#/components/schemas/UserKeyBundle",
          }),
          ...commonErrors,
        },
      },
    },
    "/user-key": {
      post: {
        tags: ["User Keys"],
        summary: "Save or replace the current user's key bundle",
        security: bearerAuth,
        requestBody: body({ $ref: "#/components/schemas/SaveUserKeyRequest" }),
        responses: {
          200: ok("Key saved", {
            type: "object",
            properties: {
              hasKey: { type: "boolean", example: true },
              publicKey: { type: "string" },
            },
          }),
          ...commonErrors,
        },
      },
    },
    "/user-key/peer/{peerId}": {
      get: {
        tags: ["User Keys"],
        summary: "Get a peer's public key",
        security: bearerAuth,
        parameters: [{ $ref: "#/components/parameters/PeerId" }],
        responses: {
          200: ok("Peer key fetched", {
            type: "object",
            properties: { publicKey: { type: "string" } },
          }),
          ...commonErrors,
        },
      },
    },
  },
};
