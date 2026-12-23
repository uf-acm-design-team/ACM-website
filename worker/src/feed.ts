import { toFeed, type FeedPost, type BeholdPost } from "./posts";

export const FEED_KEY = "feed";

export type StoredFeed = {
  posts: FeedPost[];
  fetchedAt: string; // when the last successful fetch happened (ISO date)
};

// Fetches the newest posts from our Behold feed. Throws on any problem so refreshFeed keeps the last good feed.
async function fetchBeholdPosts(env: Env): Promise<BeholdPost[]> {
  if (!env.BEHOLD_FEED_URL) {
    throw new Error("BEHOLD_FEED_URL is not set");
  }

  const response = await fetch(env.BEHOLD_FEED_URL);
  if (!response.ok) {
    throw new Error(`Behold feed returned ${response.status}`);
  }

  const data: unknown = await response.json();
  if (typeof data !== "object" || data === null || !("posts" in data) || !Array.isArray(data.posts)) {
    throw new Error("Behold feed was not in the expected shape");
  }
  return data.posts as BeholdPost[];
}

export async function refreshFeed(env: Env): Promise<void> {
  try {
    const media = await fetchBeholdPosts(env);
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