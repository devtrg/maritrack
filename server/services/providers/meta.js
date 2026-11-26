import { getJson, isoDay, daysAgo } from './http.js';

const G = () => `https://graph.facebook.com/${process.env.META_GRAPH_VERSION || 'v23.0'}`;
const qs = (o) => new URLSearchParams(o).toString();

// trackingId = Facebook Page ID. Token = Page access token (pages_read_engagement, read_insights).
// Meta renames/retires insight metrics from time to time - if a metric errors, check the current Page Insights docs.
export async function facebook(pageId, token, days) {
  const profile = await getJson(`${G()}/${pageId}?${qs({ fields: 'followers_count,fan_count', access_token: token })}`);
  const ins = await getJson(`${G()}/${pageId}/insights?${qs({
    metric: 'page_media_view,page_post_engagements', period: 'day',
    since: isoDay(daysAgo(days)), until: isoDay(new Date()), access_token: token,
  })}`);

  const byDay = {};
  for (const m of ins.data || []) {
    const key = m.name === 'page_media_view' ? 'views' : 'likes'; // post engagements are shown under "likes"
    for (const v of m.values || []) {
      const d = v.end_time.slice(0, 10);
      (byDay[d] ||= {})[key] = v.value;
    }
  }
  return {
    daily: Object.entries(byDay).map(([date, metrics]) => ({ date, metrics })),
    totals: { followers: profile.followers_count ?? profile.fan_count ?? 0 },
  };
}

// trackingId = Instagram Business/Creator account ID. Token = Meta token (instagram_basic, instagram_manage_insights).
export async function instagram(igId, token, days) {
  const profile = await getJson(`${G()}/${igId}?${qs({ fields: 'followers_count', access_token: token })}`);
  const daily = [];
  for (let i = Math.min(days, 30); i >= 1; i--) {
    const since = Math.floor(daysAgo(i).setUTCHours(0, 0, 0, 0) / 1000);
    const until = since + 86400;
    try {
      const r = await getJson(`${G()}/${igId}/insights?${qs({
        metric: 'views,likes,comments,shares', metric_type: 'total_value', period: 'day', since, until, access_token: token,
      })}`);
      const v = Object.fromEntries((r.data || []).map((m) => [m.name, m.total_value?.value ?? 0]));
      daily.push({ date: isoDay(new Date(since * 1000)), metrics: { views: v.views || 0, likes: v.likes || 0, comments: v.comments || 0, shares: v.shares || 0 } });
    } catch { /* skip days Instagram refuses */ }
  }
  return { daily, totals: { followers: profile.followers_count || 0 } };
}
