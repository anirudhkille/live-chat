import client from "prom-client";

// Collect default Node.js/process metrics (memory, CPU, event loop, GC, etc.).
client.collectDefaultMetrics({ prefix: "livechat_" });

export const register = client.register;

export const httpRequestDuration = new client.Histogram({
  name: "livechat_http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
});

export const httpRequestsTotal = new client.Counter({
  name: "livechat_http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status_code"],
});
