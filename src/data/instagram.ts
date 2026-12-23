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
  /** Build-time snapshot copy, tried if `image` fails to load. */
  fallbackImage?: string;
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
// Must match SAFE_ID in scripts/instagram-snapshot.mjs.
const SAFE_ID = /^[A-Za-z0-9_-]+$/;

// Committed sample posts: shown when INSTAGRAM_FEED_URL isn't set or a build can't reach the Worker.
// Photos live in public/instagram/samples/, newest first, each linking to its post.
const SAMPLE_POSTS: InstagramPost[] = [
  {
    id: "sample-1",
    href: "https://www.instagram.com/p/DgdE_ZDI0yM/",
    alt: "Frosty Fishbowl flyer: hot cocoa, ice cream, and an ugly holiday sweater contest. Friday, December 4, MALA 2100, 1 to 3 PM.",
    image: "/instagram/samples/1.jpg",
  },
  {
    id: "sample-2",
    href: "https://www.instagram.com/p/DgGiSW9FkZf/",
    alt: "ACM Recap collage of members presenting to a lecture hall, coding on laptops, and working together.",
    image: "/instagram/samples/2.jpg",
  },
  {
    id: "sample-3",
    href: "https://www.instagram.com/p/Dfr9D7IID09/",
    alt: "Poker Social flyer with Claude Builder Club, where players win free Claude tokens. Wednesday, November 18, CSEE 220, 7:15 PM.",
    image: "/instagram/samples/3.jpg",
  },
  {
    id: "sample-4",
    href: "https://www.instagram.com/p/Dfh9IIdoGBV/",
    alt: "Build your own AI agent with AWS flyer, with an AWS engineer Q&A, free food, and AWS merch. Thursday, November 12, McCarty Hall C 0100, 5 to 7 PM.",
    image: "/instagram/samples/4.jpg",
  },
  {
    id: "sample-5",
    href: "https://www.instagram.com/p/DfXhooVTy-H/",
    alt: "Intro to DSA Workshop flyer about data structures for LeetCode. Monday, November 9, MAT 0006, 5 to 6 PM.",
    image: "/instagram/samples/5.jpg",
  },
  {
    id: "sample-6",
    href: "https://www.instagram.com/p/DfXfWBCoeoC/",
    alt: "Bambu Asian Eatery fundraiser flyer: mention ACM at checkout to support the club. Wednesday, November 11, 3606 SW Archer Rd, 5 PM.",
    image: "/instagram/samples/6.jpg",
  },
  {
    id: "sample-7",
    href: "https://www.instagram.com/p/DfS-PguINQP/",
    alt: "Tailgate Fishbowl flyer: wear your best Gator merch the day before the Oklahoma game. Fridays, MALA 2100, 1 to 3 PM.",
    image: "/instagram/samples/7.jpg",
  },
  {
    id: "sample-8",
    href: "https://www.instagram.com/p/DfP9JeQzABV/",
    alt: "Schedule Building Pop-Up Workshop flyer: get advice on courses before spring registration. Thursday, November 5, LIT 0113, 5 to 6 PM.",
    image: "/instagram/samples/8.jpg",
  },
];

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
    return protocol === "https:" && INSTAGRAM_IMAGE_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`));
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
    fallbackImage: SAFE_ID.test(post.id) ? `/instagram/snapshot/${post.id}.jpg` : undefined,
  }));
}

async function getPosts(): Promise<InstagramPost[]> {
  const feedUrl = process.env.INSTAGRAM_FEED_URL;
  if (!feedUrl) return SAMPLE_POSTS;

  try {
    const response = await fetch(feedUrl, { next: { revalidate: REFRESH_SECONDS } });
    if (!response.ok) throw new Error(`Instagram feed returned ${response.status}`);

    const posts = parsePosts(await response.json());
    if (posts.length === 0) throw new Error("Instagram feed had no usable posts");
    return posts;
  } catch (error) {
    if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) return SAMPLE_POSTS;
    throw error;
  }
}

/*
  Returns the Instagram section content. Posts come from the Instagram Worker (worker/),
  with the committed sample posts when INSTAGRAM_FEED_URL isn't set or a build can't reach it.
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

