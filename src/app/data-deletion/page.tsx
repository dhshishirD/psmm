export default function DataDeletionPage() {
  return (
    <div className="max-w-2xl space-y-5 bg-white border border-zinc-200 rounded-xl p-8">
      <h1 className="text-2xl font-bold text-zinc-900">User Data Deletion</h1>
      <div className="space-y-4 text-sm text-zinc-700 leading-relaxed">
        <p>
          You can disconnect any connected social media account and remove its stored OAuth tokens at any time from the <strong>Connections</strong> page (<code>/settings</code>).
        </p>
        <p>
          To request complete deletion of all stored posts, analytics logs, and access tokens from <strong>HereWeGrow Social Hub</strong>, email <code>contactwithshishir@gmail.com</code> with the subject line <em>&ldquo;Data Deletion Request — smm.herewegrow.pro&rdquo;</em>. Requests are processed within 48 hours.
        </p>
      </div>
    </div>
  );
}
