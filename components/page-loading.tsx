type PageLoadingProps = {
  label?: string;
};

export function PageLoading({ label = "Loading portfolio" }: PageLoadingProps) {
  return (
    <main
      className="grid min-h-[100svh] place-items-center bg-[var(--paper)] px-6 text-[var(--ink)]"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex flex-col items-center gap-8">
        <p className="m-0 font-mono text-xs tracking-[0.09em]">
          ANNIE <span className="text-[var(--muted)]">CREATES</span>
        </p>
        <span
          className="size-6 animate-spin rounded-full border border-[var(--line)] border-t-[var(--ink)] motion-reduce:animate-none"
          aria-hidden="true"
        />
        <span className="font-mono text-[10px] uppercase tracking-[0.05em] text-[var(--muted)]">
          {label}
        </span>
      </div>
    </main>
  );
}
