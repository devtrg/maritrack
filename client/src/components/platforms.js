export const PLATFORMS = {
  facebook:         { name: 'Facebook',         color: '#1877F2', idLabel: 'Page ID',              needsToken: true,  hint: 'Page ID from your Facebook Page > About. Token: a Page access token.' },
  instagram:        { name: 'Instagram',        color: '#E1306C', idLabel: 'Instagram account ID', needsToken: true,  hint: 'Business/Creator account ID from the Graph API. Token: Meta access token.' },
  linkedin:         { name: 'LinkedIn',         color: '#0A66C2', idLabel: 'Organization ID',      needsToken: true,  hint: 'Number in your Company Page admin URL. Token: LinkedIn OAuth token.' },
  youtube:          { name: 'YouTube',          color: '#FF0000', idLabel: 'Channel ID',           needsToken: false, hint: 'Starts with UC. Find it in YouTube Studio > Settings > Channel > Advanced. No token needed.' },
  tiktok:           { name: 'TikTok',           color: '#111827', idLabel: 'Open ID',              needsToken: true,  hint: 'Token: TikTok user access token (user.info.stats, video.list).' },
  google_analytics: { name: 'Google Analytics', color: '#F59E0B', idLabel: 'GA4 Property ID',      needsToken: false, hint: 'Number from GA4 > Admin > Property details. Share the property with the service account email.' },
  search_console:   { name: 'Search Console',   color: '#34A853', idLabel: 'Property', needsToken: false, hint: 'Domain property: sc-domain:yoursite.com · URL-prefix property: https://www.yoursite.com/' },
};
export const color = (p) => PLATFORMS[p]?.color || '#64748b';
export const name = (p) => PLATFORMS[p]?.name || p;
