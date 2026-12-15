import { toFeed, type FeedPost, type InstagramMedia } from "./posts";
import { SAMPLE_MEDIA } from "./sample";

export const FEED_KEY = "feed";

export type StoredFeed = {
  posts: FeedPost[];
  fetchedAt: string; // when the last successful fetch happened (ISO date)
};

// Temporary: returns sample posts until the new token arrives.
async function fetchInstagramMedia(env: Env): Promise<InstagramMedia[]> {
  return SAMPLE_MEDIA;
}

export async function refreshFeed(env: Env): Promise<void> {
  try {
    const media = await fetchInstagramMedia(env);
    const posts = toFeed(media);

    if (posts.length === 0) {
      console.warn("refreshFeed: no usable posts, keeping the last good feed");
      return;
    }

    const feed: StoredFeed = { posts, fetchedAt: new Date().toISOString() };
    await env.INSTAGRAM.put(FEED_KEY, JSON.stringify(feed));
    console.log(`refreshFeed: saved ${posts.length} posts`);
  } catch (error) {
    console.error("refreshFeed failed, keeping the last good feed:", error);
  }
}