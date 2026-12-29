# Social Media Policy & Reach Safeguards (HereWeGrow)

Permanent rules enforced in code (`src/lib/publishers.ts`, `src/app/compose/page.tsx`) and content guidelines to avoid Community Guidelines violations, spam flags, and organic reach drops:

1. **Never put raw URLs (`herewegrow.pro/...`, `https://...`) inside TikTok, Instagram, or Pinterest captions.**
   - TikTok's automated spam/job-scam filter flags accounts that combine external links with job/overseas/government keywords.
   - `publishers.ts` automatically strips raw URLs from TikTok, Instagram, and Pinterest captions and appends `"👉 Link in bio"` (pointing to `https://smm.herewegrow.pro/links`).
2. **Use First-Comment Mode for Facebook & YouTube (`linkPlacement = "first_comment"`).**
   - Keeps outbound links out of the main post caption (protecting organic reach) and posts the tracked `/go/` link in the **first comment** via Make.com (`Create a Comment`).
3. **Avoid high-risk trigger words in captions** (`"ভুয়া"` / `"fake"`, `"guaranteed job"`, `"visa guarantee"`, `"bkash"`, `"nagad"`).
   - Frame educational posts positively (e.g., *"verified career guide"*, *"smart CV checklist"*) instead of calling out scams/fake circulars in captions.
4. **Pinterest domain rule:** Keep using `smm.herewegrow.pro` / `herewegrow.pro` cleanly only once Pinterest Standard access & domain unblock are confirmed.
