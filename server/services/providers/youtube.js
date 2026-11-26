import { getJson } from './http.js';

const API = 'https://www.googleapis.com/youtube/v3';

// trackingId = Channel ID (starts with UC...). Uses the shared YOUTUBE_API_KEY - no token per account needed.
export default async function youtube(channelId) {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new Error('YOUTUBE_API_KEY is not set');

  const ch = await getJson(`${API}/channels?part=statistics,contentDetails&id=${channelId}&key=${key}`);
  const c = ch.items?.[0];
  if (!c) throw new Error('Channel not found - check the Channel ID');

  let likes = 0, comments = 0;
  const uploads = c.contentDetails?.relatedPlaylists?.uploads;
  if (uploads) {
    const pl = await getJson(`${API}/playlistItems?part=contentDetails&maxResults=50&playlistId=${uploads}&key=${key}`);
    const ids = (pl.items || []).map((i) => i.contentDetails.videoId).join(',');
    if (ids) {
      const vids = await getJson(`${API}/videos?part=statistics&id=${ids}&key=${key}`);
      for (const v of vids.items || []) {
        likes += Number(v.statistics.likeCount || 0);
        comments += Number(v.statistics.commentCount || 0);
      }
    }
  }
  const views = Number(c.statistics.viewCount || 0);
  return {
    daily: [],
    totals: {
      views, likes, comments,
      followers: Number(c.statistics.subscriberCount || 0),
      engagementRate: views ? +(((likes + comments) / views) * 100).toFixed(2) : 0,
    },
  };
}
