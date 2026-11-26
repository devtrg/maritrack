import { getJson } from './http.js';

// trackingId = TikTok open_id (informational). Token = user access token with user.info.stats + video.list scopes.
export default async function tiktok(_openId, token) {
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  const info = await getJson('https://open.tiktokapis.com/v2/user/info/?fields=follower_count,likes_count', { headers });
  const u = info.data?.user || {};

  const list = await getJson('https://open.tiktokapis.com/v2/video/list/?fields=id,view_count,like_count,comment_count,share_count', {
    method: 'POST', headers, body: JSON.stringify({ max_count: 20 }),
  });
  let views = 0, comments = 0, shares = 0;
  for (const v of list.data?.videos || []) {
    views += v.view_count || 0; comments += v.comment_count || 0; shares += v.share_count || 0;
  }
  const likes = u.likes_count || 0;
  return {
    daily: [],
    totals: {
      views, likes, comments, shares,
      followers: u.follower_count || 0,
      engagementRate: views ? +(((likes + comments + shares) / views) * 100).toFixed(2) : 0,
    },
  };
}
