import { log } from "../lib/logger.js";
import { z } from "zod";

const endpoint = process.env.CAP_ENDPOINT?.replace(/\/+$/, "");
const secret = process.env.CAP_SECRET;

if (Boolean(endpoint) !== Boolean(secret)) {
    throw new Error("CAP_ENDPOINT and CAP_SECRET must be set together");
}

const resultSchema = z.object({
    success: z.boolean(),
    error: z.unknown().optional(),
});

export async function verifyCaptcha(token: string | undefined, action: "login" | "signup") {
    if (!endpoint) return "ok"; // captcha is off
    if (!token) return "failed";

    try {
        const res = await fetch(`${endpoint}/siteverify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ secret, response: token, action }),
            signal: AbortSignal.timeout(5000),
        });
        const result = resultSchema.parse(await res.json());
        if (result.success) return "ok";

        log.warn({ action, status: res.status, reason: result.error }, "captcha rejected");
        return res.status >= 500 ? "unavailable" : "failed";
    } catch (err) {
        log.error({ err }, "captcha check failed");
        return "unavailable";
    }
}
