# HWG Social Hub (Self-Hosted Social Media Manager & Traffic Engine)

A self-owned, Buffer-style Next.js web application built for **Facebook, Instagram, YouTube, TikTok, and Pinterest**, focused on **driving and tracking website visitors**.

## Features Included
- **Dashboard (`/`)**: KPI overview (Website Clicks, Total Reach/Views, Published, Scheduled), recent posts list, one-click **Publish Now**, and **Run Due Posts** trigger.
- **Post Composer (`/compose`)**: Write once, add optional per-platform captions, attach media URLs, set a destination website URL + UTM campaign, auto-sync to your `/links` Bio Page, and schedule or publish immediately.
- **Content Calendar (`/calendar`)**: Grouped schedule view across all 5 channels.
- **Short-Link & UTM Tracker (`/go/[slug]`)**: Logs every click (platform, post ID, timestamp, user-agent, referer) into `data/smm-db.json` and `302` redirects with UTM parameters (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`).
- **Link-in-Bio Hub (`/links`)**: Public mobile-first landing page for Instagram & TikTok bios where every button routes through `/go/[slug]?p=bio`.
- **Traffic & Analytics (`/analytics`)**: Channel-by-channel click breakdown, post-by-post views vs. website clicks, and live click log.
- **Connections & n8n Bridge (`/settings`)**: Configure Meta Graph API (FB Page + IG Business), Pinterest API v5, TikTok Content Posting API, YouTube Data API v3, or an **n8n Publish Webhook URL**. Unconfigured channels run safely in **Simulation Mode**.

## Running Locally (Important Note for Google Drive `H:\My Drive`)
Google Drive for Desktop (`H:\My Drive`) does not support `node_modules` symlinks or rapid `npm` tar extraction.
To run and build the app:
1. Copy this `SMM` folder to a local NTFS drive (for example `C:\dev\hwg-smm`).
2. Run:
   ```bash
   npm install
   npm run dev
   ```
3. Open `http://localhost:3000`.
