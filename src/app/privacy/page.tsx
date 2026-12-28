export default function PrivacyPage() {
  return (
    <div className="max-w-2xl space-y-5 bg-white border border-zinc-200 rounded-xl p-8">
      <h1 className="text-2xl font-bold text-zinc-900">Privacy Policy</h1>
      <p className="text-xs text-zinc-500">Last updated: December 28, 2026</p>
      <div className="space-y-4 text-sm text-zinc-700 leading-relaxed">
        <p>
          <strong>HereWeGrow Social Hub</strong> (&ldquo;we&rdquo;, &ldquo;our&rdquo;) is an internal social media management and analytics tool operated by HereWeGrow / Career Solutions at <code>smm.herewegrow.pro</code>.
        </p>
        <p>
          <strong>Data We Process:</strong> When authorized via official OAuth APIs (Meta Graph API for Facebook &amp; Instagram, YouTube Data API, Pinterest API v5, and TikTok Content Posting API), we store only the access tokens and post metadata required to schedule, publish, and measure engagement on connected accounts.
        </p>
        <p>
          <strong>Link Click Analytics:</strong> Our <code>/go/</code> redirect links log anonymized click timestamps, target URLs, and platform source parameters to measure website traffic.
        </p>
        <p>
          <strong>Data Sharing:</strong> We do not sell, rent, or share connected account tokens or analytics data with third parties.
        </p>
        <p>
          <strong>Contact:</strong> For privacy requests, contact <code>contactwithshishir@gmail.com</code>.
        </p>
      </div>
    </div>
  );
}
