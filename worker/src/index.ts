import { refreshFeed, FEED_KEY } from "./feed";

const REFRESH = "0 22 * * *";
const DAILY = "15 22 * * *";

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
        if (controller.cron === REFRESH) {
          await refreshFeed(env);
        }
        if (controller.cron === DAILY) {
          try {
            const res = await fetch(env.DEPLOY_HOOK_URL, { method: "POST" }); 
            if (!res.ok) {
              console.error(`deploy hook failed with status ${res.status}`);
            }
          } catch (error) {
            console.error(`deploy hook request failed: ${error}`);
          }
        }
    },
  } satisfies ExportedHandler<Env>;