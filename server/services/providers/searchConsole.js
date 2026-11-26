import { GoogleAuth } from 'google-auth-library';
import { isoDay, daysAgo } from './http.js';

let auth;
const getAuth = () => {
  if (!process.env.GOOGLE_SERVICE_ACCOUNT_JSON) throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON is not set');
  return (auth ||= new GoogleAuth({
    credentials: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON),
    scopes: ['https://www.googleapis.com/auth/webmasters.readonly'],
  }));
};

// trackingId = Search Console property exactly as listed there:
//   Domain property     -> sc-domain:example.com
//   URL-prefix property -> https://www.example.com/
export default async function searchConsole(siteUrl, _token, days) {
  const client = await getAuth().getClient();
  const res = await client.request({
    url: `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
    method: 'POST',
    data: {
      startDate: isoDay(daysAgo(Math.max(days, 7))),
      endDate: isoDay(new Date()),
      dimensions: ['date'],
      rowLimit: 1000,
    },
  });

  const daily = (res.data.rows || []).map((r) => ({
    date: r.keys[0],
    metrics: {
      clicks: r.clicks,
      views: r.impressions,
      engagementRate: +(r.ctr * 100).toFixed(2),
    },
  }));
  return { daily, totals: null };
}