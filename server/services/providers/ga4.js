import { BetaAnalyticsDataClient } from '@google-analytics/data';

let client;
const getClient = () => {
  if (!process.env.GOOGLE_SERVICE_ACCOUNT_JSON) throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON is not set');
  return (client ||= new BetaAnalyticsDataClient({ credentials: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON) }));
};

// trackingId = GA4 numeric Property ID (GA4 > Admin > Property details). Not the "G-XXXX" measurement ID.
export default async function ga4(propertyId, _token, days) {
  const [res] = await getClient().runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: `${days}daysAgo`, endDate: 'today' }],
    dimensions: [{ name: 'date' }],
    metrics: [{ name: 'sessions' }, { name: 'screenPageViews' }, { name: 'engagementRate' }, { name: 'eventCount' }],
  });

  const daily = (res.rows || []).map((r) => {
    const d = r.dimensionValues[0].value; // YYYYMMDD
    const [sessions, views, er, events] = r.metricValues.map((m) => Number(m.value));
    return {
      date: `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`,
      metrics: { sessions, views, clicks: events, engagementRate: +(er * 100).toFixed(2) },
    };
  });
  return { daily, totals: null };
}
