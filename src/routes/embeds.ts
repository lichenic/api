import { Hono } from "hono";
import { html, raw } from "hono/html";
import { z } from "zod";
import { getPost, type PostDetail } from "../services/posts.js";

export const embedsRoute = new Hono();

const webOrigin = (process.env.WEB_ORIGIN || "http://localhost:5174").replace(/\/+$/, "");


function truncate(text: string, max: number) {
    const chars = [...text];
    return chars.length > max ? `${chars.slice(0, max).join("").trimEnd()}...` : text;
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

function discordEmbed(post: PostDetail, text: string, url: string, max: number) {
    const author = `**${post.author}**${post.replyToId ? " replied" : ""}`;
    const title = post.title.trim() && `## ${truncate(post.title.trim(), max)}`;
    const counts = [
        plural(post.counts.likes, "like", "likes"),
        plural(post.counts.reposts, "repost", "reposts"),
        plural(post.counts.replies, "reply", "replies"),
    ].join(" | ");

    return JSON.stringify({
        component: {
            type: 17,
            accent_color: 0xb05cc9,
            components: [
                {
                    type: 9,
                    components: [
                        {
                            type: 10,
                            content: [author, title, (truncate(text, max))].filter(Boolean).join("\n"),
                        },
                    ],
                    accessory: {
                        type: 11,
                        media: { url: `${webOrigin}/poop.png` },
                        description: "Lichenic logo",
                    },
                },
                { type: 10, content: `-# ${counts} | <t:${Math.floor(post.createdAt.getTime() / 1000)}:D>` },
                { type: 1, components: [{ type: 2, style: 5, url, label: "View post" }] },
            ],
        },
    }).replace(/</g, "\\u003c");
}

embedsRoute.get("/posts/:id", async c => {
    const id = c.req.param("id");
    const post = z.uuid().safeParse(id).success ? await getPost(id) : null;
    if (!post) return c.fail("posts.not_found", "not found", 404);

    const url = `${webOrigin}/posts/${post.id}`;
    const text = post.blocks.map(block => (block.content as { text: string }).text).join("\n");
    const title = post.title.trim() || `${post.author} on Lichenic`;

    let max = 300;
    let embed = discordEmbed(post, text, url, max);
    while (Buffer.byteLength(embed) > 3000) {
        max = Math.floor(max / 2);
        embed = discordEmbed(post, text, url, max);
    }

    return c.html(html`<!doctype html>
<html lang="en">
    <head>
        <meta charset="utf-8" />
        <title>${title}</title>
        <meta property="og:site_name" content="Lichenic" />
        <meta property="og:type" content="article" />
        <meta property="og:title" content="${title}" />
        <meta property="og:description" content="${truncate(text, 300)}" />
        <meta property="og:url" content="${url}" />
        <meta property="og:image" content="${webOrigin}/poop.png" />
        <script id="discord:component-embed" type="application/json">${raw(embed)}</script>
    </head>
    <body>
        <a href="${url}">${title}</a>
    </body>
</html>`);
});
