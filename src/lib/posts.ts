// Reads what a platform officially shows about a post. YouTube gives views with our key. TikTok gives title and picture;
// its view count needs the creator to connect the account (TikTok Display API, video.list).
export type Address = { platform: 'TikTok' | 'Instagram' | 'YouTube'; url: string; vid: string };
export function addressOf(raw: string): Address | null {
  let u: URL; try { u = new URL(/^https?:/.test(raw) ? raw : 'https://' + raw); } catch { return null; }
  const h = u.hostname.replace(/^(www|m|vm|vt)\./, ''), p = u.pathname;
  if (h === 'youtu.be' || h === 'youtube.com') {
    const id = h === 'youtu.be' ? p.slice(1, 12) : (u.searchParams.get('v') ?? p.match(/\/(?:shorts|live|embed)\/([\w-]{11})/)?.[1] ?? '');
    return /^[\w-]{11}$/.test(id) ? { platform: 'YouTube', url: `https://www.youtube.com/watch?v=${id}`, vid: id } : null;
  }
  if (h === 'tiktok.com') { const id = p.match(/\/video\/(\d+)/)?.[1] ?? p.split('/').filter(Boolean).at(-1) ?? ''; return id ? { platform: 'TikTok', url: `https://www.tiktok.com${p}`, vid: id } : null; }
  if (h === 'instagram.com') { const id = p.match(/\/(?:p|reel|reels|stories\/[\w.]+)\/([\w-]+)/)?.[1]; return id ? { platform: 'Instagram', url: `https://www.instagram.com${p}`, vid: id } : null; }
  return null;
}
export async function readPost(a: Address): Promise<{ title: string; thumb?: string; views: number; live: boolean }> {
  const none = { title: `${a.platform} post`, views: 0, live: false }, stop = { signal: AbortSignal.timeout(4000) };
  try {
    if (a.platform === 'YouTube' && process.env.YOUTUBE_API_KEY) {
      const r = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${a.vid}&key=${process.env.YOUTUBE_API_KEY}`, stop), v = (await r.json()).items?.[0];
      return v ? { title: String(v.snippet.title).slice(0, 90), thumb: v.snippet.thumbnails?.medium?.url, views: +v.statistics.viewCount || 0, live: true } : none;
    }
    if (a.platform !== 'Instagram') {
      const r = await fetch((a.platform === 'TikTok' ? 'https://www.tiktok.com/oembed?url=' : 'https://www.youtube.com/oembed?format=json&url=') + encodeURIComponent(a.url), stop), j = await r.json();
      return j.title ? { title: String(j.title).slice(0, 90), thumb: j.thumbnail_url, views: 0, live: false } : none;
    }
  } catch { /* the platform did not answer in time: keep the post and show it without numbers */ }
  return none;
}
