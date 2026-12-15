// What Instagram sends for each post (only the fields we'll ask for).
export type InstagramMedia = {
    id: string;
    caption?: string;
    media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
    media_url?: string;
    thumbnail_url?: string;
    permalink: string;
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
  
  function toFeedPost(media: InstagramMedia): FeedPost | null {
    const image = media.media_type === "VIDEO" ? media.thumbnail_url : media.media_url;
    if (!image) return null;
    return { id: media.id, href: media.permalink, alt: toAlt(media.caption), image };
  }
  
  export function toFeed(items: InstagramMedia[]): FeedPost[] {
    return items
      .map(toFeedPost)
      .filter((post): post is FeedPost => post !== null)
      .slice(0, FEED_SIZE);
  }