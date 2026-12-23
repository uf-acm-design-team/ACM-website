/* 
Runs before `next build`. Saves the current Instagram images to public/instagram/snapshot/<post id>.jpg,
so tiles can fall back to them if Instagram's links expire. Never fails the build.
*/
import { mkdir, rm, writeFile } from "node:fs/promises";

const SNAPSHOT_DIR = "public/instagram/snapshot";
// Must match SAFE_ID in src/data/instagram.ts.
const SAFE_ID = /^[A-Za-z0-9_-]+$/;

async function main() {
  const feedUrl = process.env.INSTAGRAM_FEED_URL;
  if (!feedUrl) {
    console.log("instagram-snapshot: INSTAGRAM_FEED_URL not set, skipping");
    return;
  }

  const response = await fetch(feedUrl);
  if (!response.ok) throw new Error(`feed returned ${response.status}`);
  const { posts } = await response.json();
  if (!Array.isArray(posts)) throw new Error("feed had no posts array");

  const images = [];
  for (const post of posts) {
    if (typeof post?.id !== "string" || !SAFE_ID.test(post.id)) continue;
    if (typeof post.image !== "string" || !post.image.startsWith("https://")) continue;
    try {
      const image = await fetch(post.image);
      if (!image.ok) throw new Error(`status ${image.status}`);
      images.push({ id: post.id, bytes: new Uint8Array(await image.arrayBuffer()) });
    } catch (error) {
      console.warn(`instagram-snapshot: skipped post ${post.id}: ${error.message}`);
    }
  }

  if (images.length === 0) {
    console.warn("instagram-snapshot: no images downloaded, keeping the old snapshot");
    return;
  }

  await rm(SNAPSHOT_DIR, { recursive: true, force: true });
  await mkdir(SNAPSHOT_DIR, { recursive: true });
  for (const { id, bytes } of images) {
    await writeFile(`${SNAPSHOT_DIR}/${id}.jpg`, bytes);
  }
  console.log(`instagram-snapshot: saved ${images.length} of ${posts.length} images`);
}

main().catch((error) => {
  console.warn(`instagram-snapshot: skipped, ${error.message}`);
});