import type { InstagramMedia } from "./posts";

export const SAMPLE_MEDIA: InstagramMedia[] = [
    { id: "1", caption: "Build night!", media_type: "IMAGE", media_url: "https://example.com/1.jpg", permalink: "https://instagram.com/p/1" },
    { id: "2", caption: "Workshop recap", media_type: "VIDEO", media_url: "https://example.com/2.mp4", thumbnail_url: "https://example.com/2.jpg", permalink: "https://instagram.com/p/2" },
    { id: "3", media_type: "CAROUSEL_ALBUM", media_url: "https://example.com/3.jpg", permalink: "https://instagram.com/p/3" },
    { id: "4", caption: "Broken post", media_type: "IMAGE", permalink: "https://instagram.com/p/4" },
];