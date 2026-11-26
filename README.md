# Social Tracker (MERN module for Internal Company Hub)

## Run it
```bash
cd server && cp .env.example .env   # fill in values
npm install && npm run seed         # creates admin@company.com / ChangeMe123
npm run dev                         # API on :5000

cd ../client && npm install && npm run dev   # app on :5173
```
Log in -> Accounts -> pick a platform, paste its ID (+ token if asked) -> Add and sync -> Dashboard.

## What each platform needs
| Platform | "Tracking number" | Extra credential |
|---|---|---|
| Facebook | Page ID | Page access token (pages_read_engagement, read_insights) |
| Instagram | Instagram Business/Creator account ID | Meta access token (instagram_basic, instagram_manage_insights) |
| LinkedIn | Organization ID | OAuth token, needs Community Management API approval |
| YouTube | Channel ID (UC...) | One YOUTUBE_API_KEY in .env |
| Google Analytics | GA4 Property ID (number) | Service-account JSON in .env; add its email as Viewer on the property |
| TikTok | Open ID | User access token (user.info.stats, video.list) |

## How numbers are stored
- GA4, Facebook, Instagram return real per-day numbers.
- YouTube, LinkedIn, TikTok only give lifetime totals, so each sync stores the growth since the last sync.
  History for these starts from the day you add the account.
- A daily sync runs at 02:00 server time; the Sync buttons run it on demand.
# maritrack
