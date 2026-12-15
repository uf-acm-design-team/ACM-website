import type { StaticImageData } from "next/image";
// Avatar exported from Figma (UF ACM / Instagram avatar, 150×150).
import avatar from "@/app/components/Instagram/avatar.png";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { INSTAGRAM_IMAGE_HOSTS } from "@/data/instagramImageHosts";

export type InstagramPost = {
  id: string;
  /** Permalink to the post on Instagram. */
  href: string;
  alt: string;
  /** Image URL or static import. Undefined → the placeholder tile is rendered. */
  image?: string | StaticImageData;
};

export type InstagramProfile = {
  name: string;
  handle: string;
  subtitle: string;
  profileUrl: string;
  /** Image URL or static import. Undefined → a plain colored circle is rendered. */
  avatar?: string | StaticImageData;
};

export type InstagramContent = {
  heading: string;
  subtext: string;
  followLabel: string;
  /** Shown on post tiles that have no image yet. */
  placeholderLabel: string;
  /** Shown under the posts on touch-size screens instead of the arrows. */
  swipeHint: string;
  previousLabel: string;
  nextLabel: string;
  profile: InstagramProfile;
  posts: InstagramPost[];
};

const PROFILE_URL = "https://www.instagram.com/uf.acm/";
const REFRESH_SECONDS = 3600;

const PLACEHOLDER_POSTS: InstagramPost[] = Array.from({ length: 8 }, (_, i) => ({
  id: `post-${i + 1}`,
  href: PROFILE_URL,
  alt: `UF ACM Instagram post ${i + 1}`,
}));

// What the Worker's /feed returns for each post (see worker/src/posts.ts).
type FeedPost = { id: string; href: string; alt: string; image: string };

function isFeedPost(value: unknown): value is FeedPost {
  if (typeof value !== "object" || value === null) return false;
  const post = value as Record<string, unknown>;
  return (
    typeof post.id === "string" &&
    typeof post.href === "string" &&
    post.href.startsWith("https://") &&
    typeof post.alt === "string" &&
    typeof post.image === "string"
  );
}

function isAllowedImage(image: string): boolean {
  try {
    const { protocol, hostname } = new URL(image);
    return protocol === "https:" && INSTAGRAM_IMAGE_HOSTS.some((host) => hostname.endsWith(`.${host}`));
  } catch {
    return false;
  }
}

function parsePosts(data: unknown): InstagramPost[] {
  if (typeof data !== "object" || data === null || !("posts" in data) || !Array.isArray(data.posts)) {
    throw new Error("Instagram feed was not in the expected shape");
  }
  // Images from unexpected hosts are dropped; the tile shows the placeholder instead of a broken image.
  return data.posts.filter(isFeedPost).map((post) => ({
    id: post.id,
    href: post.href,
    alt: post.alt,
    image: isAllowedImage(post.image) ? post.image : undefined,
  }));
}

async function getPosts(): Promise<InstagramPost[]> {
  const feedUrl = process.env.INSTAGRAM_FEED_URL;
  if (!feedUrl) return PLACEHOLDER_POSTS;

  try {
    const response = await fetch(feedUrl, { next: { revalidate: REFRESH_SECONDS } });
    if (!response.ok) throw new Error(`Instagram feed returned ${response.status}`);

    const posts = parsePosts(await response.json());
    if (posts.length === 0) throw new Error("Instagram feed had no usable posts");
    return posts;
  } catch (error) {
    if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) return PLACEHOLDER_POSTS;
    throw error;
  }
}

/*
  Returns the Instagram section content. Posts come from the Instagram Worker (worker/),
  with placeholder posts when INSTAGRAM_FEED_URL isn't set or a build can't reach it.
 */
export async function getInstagram(): Promise<InstagramContent> {
  return {
    heading: "Follow Us on Instagram",
    subtext: "Photos and updates from UF ACM.",
    followLabel: "Follow",
    placeholderLabel: "Placeholder image",
    swipeHint: "Swipe to explore",
    previousLabel: "Previous posts",
    nextLabel: "Next posts",
    profile: {
      name: "UF ACM",
      handle: "uf.acm",
      subtitle: "University of Florida",
      profileUrl: PROFILE_URL,
      avatar,
    },
    posts: await getPosts(),
  };
}

