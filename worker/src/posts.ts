// What Behold sends for each post (only the fields we use).
export type BeholdPost = {
  id: string;
  permalink: string;
  mediaType: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  mediaUrl?: string | null;
  thumbnailUrl?: string;
  altText?: string;
  caption?: string;
  prunedCaption?: string;
  sizes?: { medium?: { mediaUrl: string } };
};
  
  // What the website expects. Keep in sync with InstagramPost in src/data/instagram.ts.
  export type FeedPost = {
    id: string;
    href: string;
    alt: string;
    image: string;
  };
  
  const FEED_SIZE = 8;
  const ALT_MAX = 120;
  const DEFAULT_ALT = "UF ACM Instagram post";
  
  function toAlt(caption: string | undefined): string {
    const text = caption?.trim();
    if (!text) return DEFAULT_ALT;
    return text.length > ALT_MAX ? `${text.slice(0, ALT_MAX).trimEnd()}…` : text;
  }
  
  function toFeedPost(media: BeholdPost): FeedPost | null {
    // Behold's resized copy first. A video's own mediaUrl is an .mp4, so only use it for non-videos.
    const rawImage = media.mediaType === "VIDEO" ? undefined : media.mediaUrl;
    const image = media.sizes?.medium?.mediaUrl ?? media.thumbnailUrl ?? rawImage;
    if (!image) return null;
    return {
      id: media.id,
      href: media.permalink,
      alt: toAlt(media.altText ?? media.prunedCaption),
      image,
    };
  }
  
  export function toFeed(items: BeholdPost[]): FeedPost[] {
    return items
      .map(toFeedPost)
      .filter((post): post is FeedPost => post !== null)
      .slice(0, FEED_SIZE);
  }