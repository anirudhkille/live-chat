import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "./app.js";
import { prisma } from "./config/prisma.js";
import { redis } from "./config/redis.js";

describe("HTTP app", () => {
  after(async () => {
    await prisma.$disconnect();
    redis.disconnect();
  });

  test("GET /api/health returns 200", async () => {
    const res = await request(app).get("/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(typeof res.body.data.uptime === "number");
  });

  test("GET /api/ready returns 200 when dependencies are up", async () => {
    const res = await request(app).get("/api/ready");
    assert.equal(res.status, 200);
    assert.equal(res.body.data.database, true);
    assert.equal(res.body.data.redis, true);
  });

  test("GET /api/docs.json returns a valid OpenAPI document", async () => {
    const res = await request(app).get("/api/docs.json");
    assert.equal(res.status, 200);
    assert.equal(res.body.openapi, "3.0.3");
    assert.ok(Object.keys(res.body.paths).length > 0);
  });

  test("GET /api/docs serves Swagger UI", async () => {
    const res = await request(app).get("/api/docs/");
    assert.equal(res.status, 200);
    assert.match(res.text, /swagger-ui/);
  });

  test("unknown route returns 404 envelope", async () => {
    const res = await request(app).get("/api/does-not-exist");
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, "Route not found");
  });

  test("protected route without token returns 401", async () => {
    const res = await request(app).get("/api/user/me/preferences");
    assert.equal(res.status, 401);
  });
});
