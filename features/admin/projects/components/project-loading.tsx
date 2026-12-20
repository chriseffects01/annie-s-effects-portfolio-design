export function ProjectLoading({ label }: { label: string }) {
  return <div className="project-loading" role="status" aria-live="polite"><span className="project-loading-spinner" aria-hidden="true" />{label}</div>;
}
