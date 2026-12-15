import { toFeed } from "./posts";
import { SAMPLE_MEDIA } from "./sample";
import { refreshFeed, FEED_KEY } from "./feed";


const HOURLY = "0 * * * *";

const GRAPH = "https://graph.facebook.com/v27.0";

async function graph(path: string, token: string): Promise<unknown> {
    const url = new URL(GRAPH + path);
    url.searchParams.set("access_token", token);
    const res = await fetch(url);
    return res.json();
  }

export default {
    async fetch(request: Request, env: Env): Promise<Response> {

      const url = new URL(request.url);

      if (url.pathname === "/test-feed") {
        return Response.json(toFeed(SAMPLE_MEDIA));
      }

      if (url.pathname === "/test-instagram") {
        const token = env.IG_ACCESS_TOKEN;
        return Response.json({
            me: await graph("/me?fields=id,name", token),
            pages: await graph("/me/accounts?fields=name,instagram_business_account", token),
            permissions: await graph("/me/permissions", token),
        });
      }

      if (url.pathname === "/feed") {
        if (request.method !== "GET") {
          return new Response("Method not allowed", { status: 405, headers: { Allow: "GET" } });
        }
      
        const feed = await env.INSTAGRAM.get(FEED_KEY);
        if (feed === null) {
          return new Response("No feed saved yet", { status: 503 });
        }
      
        return new Response(feed, { headers: { "Content-Type": "application/json" } });
      }
      
      return new Response("Not found", { status: 404 });
    },

    async scheduled(controller: ScheduledController, env: Env): Promise<void> {
        if (controller.cron === HOURLY) {
          await refreshFeed(env);
        }
    },
  } satisfies ExportedHandler<Env>;