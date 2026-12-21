// Hosts that serve post images: Behold, plus Instagram's own CDN as a fallback. Used by next.config.ts
// to allow them in next/image, and by getPosts to drop any image from somewhere else.
export const INSTAGRAM_IMAGE_HOSTS = ["behold.pictures", "cdninstagram.com", "fbcdn.net"];

