import { refreshFeed, FEED_KEY } from "./feed";

const HOURLY = "0 * * * *";

export default {
    async fetch(request: Request, env: Env): Promise<Response> {

      const url = new URL(request.url);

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