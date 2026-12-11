// Optional: download free stock clips (Pexels licence) into public/videos.
// The site works without them (every section falls back to a live 3D scene).
// Usage: PEXELS_API_KEY=xxxx node scripts/fetch-media.mjs
import { writeFile, mkdir, appendFile } from "node:fs/promises";

const key = process.env.PEXELS_API_KEY;
if (!key) { console.error("Set PEXELS_API_KEY (free at pexels.com/api)"); process.exit(1); }

const wanted = {
  "hero.mp4": "circuit board technology",
  "military.mp4": "military radar night",
  "transport.mp4": "highway traffic night aerial",
  "healthcare.mp4": "heart monitor hospital",
  "fishing.mp4": "fishing boat sea",
  "water.mp4": "water channel flowing",
};

await mkdir("public/videos", { recursive: true });
await appendFile("CREDITS.md", "");
for (const [file, q] of Object.entries(wanted)) {
  const r = await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(q)}&orientation=landscape&size=medium&per_page=5`, { headers: { Authorization: key } });
  const j = await r.json();
  const v = j.videos?.find((x) => x.duration <= 30) ?? j.videos?.[0];
  if (!v) { console.warn("no result for", q); continue; }
  const f = v.video_files.filter((x) => x.file_type === "video/mp4" && x.width <= 1920).sort((a, b) => b.width - a.width)[0];
  const buf = Buffer.from(await (await fetch(f.link)).arrayBuffer());
  await writeFile(`public/videos/${file}`, buf);
  await appendFile("CREDITS.md", `- ${file}: "${q}" by ${v.user.name} on Pexels, ${v.url}\n`);
  console.log("saved", file);
}
