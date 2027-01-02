import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { cors } from "hono/cors";
import { log } from "./lib/logger.js";
import { fail } from "./lib/response.js";
import { requestLogger } from "./middleware/log.js";
import { responseHelpers } from "./middleware/response.js";
import { auth } from "./routes/auth.js";
import { embedsRoute } from "./routes/embeds.js";
import { interactionsRoute } from "./routes/interactions.js";
import { postsRoute } from "./routes/posts.js";

export const app = new Hono();

const allowedOrigins = new Set(
    (
        process.env.CORS_ORIGINS ??
        "http://localhost:5173,http://localhost:5174,tauri://localhost,http://tauri.localhost,https://tauri.localhost"
    )
        .split(",")
        .map(origin => origin.trim())
        .filter(Boolean),
);

app.use("*", cors({
    origin: origin => allowedOrigins.has(origin) ? origin : undefined,
    allowHeaders: ["Authorization", "Content-Type"],
    allowMethods: ["GET", "POST", "DELETE", "OPTIONS"],
    maxAge: 600,
}));

app.use("*", responseHelpers);
app.use("*", requestLogger);

app.get("/", c => c.text("lichenic server is running!"));
app.get("/health", c => c.json({ ok: true }));

app.route("/auth", auth);
app.route("/posts", postsRoute);
app.route("/posts", interactionsRoute);
app.route("/embeds", embedsRoute);

app.notFound(c => fail(c, "not_found", "route not found", 404));

app.onError((err, c) => {
    if (err instanceof HTTPException) {
        return fail(c, "http_error", err.message || "request failed", err.status);
    }

    log.error(
        {
            err,
            method: c.req.method,
            path: c.req.path,
        },
        "unhandled error",
    );

    return fail(c, "internal_error", "internal server error", 500);
});
