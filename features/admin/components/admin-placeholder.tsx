export function AdminPlaceholder({ title }: { title: string }) {
  return (
    <section aria-labelledby="placeholder-title">
      <p className="admin-eyebrow">Studio workspace</p>
      <h1 id="placeholder-title">{title}</h1>
      <div className="admin-welcome-note">
        <span className="admin-eyebrow">Coming in a future phase</span>
        <p>This space is reserved for {title.toLowerCase()}. Its tools are not available yet.</p>
      </div>
    </section>
  );
}
