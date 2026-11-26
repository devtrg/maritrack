import { getJson } from './http.js';

// trackingId = numeric Organization (Company Page) ID. Token = OAuth token with r_organization_social
// (needs LinkedIn Community Management API access).
export default async function linkedin(orgId, token) {
  const headers = {
    Authorization: `Bearer ${token}`,
    'Linkedin-Version': process.env.LINKEDIN_VERSION || '202506',
    'X-Restli-Protocol-Version': '2.0.0',
  };
  const urn = encodeURIComponent(`urn:li:organization:${orgId}`);
  const base = 'https://api.linkedin.com/rest';

  const size = await getJson(`${base}/networkSizes/${urn}?edgeType=COMPANY_FOLLOWED_BY_MEMBER`, { headers });
  const stats = await getJson(`${base}/organizationalEntityShareStatistics?q=organizationalEntity&organizationalEntity=${urn}`, { headers });
  const s = stats.elements?.[0]?.totalShareStatistics || {};

  return {
    daily: [],
    totals: {
      views: s.impressionCount || 0,
      clicks: s.clickCount || 0,
      likes: s.likeCount || 0,
      comments: s.commentCount || 0,
      shares: s.shareCount || 0,
      followers: size.firstDegreeSize || 0,
      engagementRate: +((s.engagement || 0) * 100).toFixed(2),
    },
  };
}
