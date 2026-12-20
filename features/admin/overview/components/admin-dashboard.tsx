"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { dashboardService } from "@/features/admin/overview/services/dashboard-service";
import type { AdminDashboardData } from "@/features/admin/overview/services/dashboard-service";

const shortcuts = [
  { label: "Projects", href: "/admin/projects", note: "Create and edit work" },
  { label: "Media Library", href: "/admin/media", note: "Browse attached media" },
  {
    label: "Behind-the-Scenes",
    href: "/admin/behind-scenes",
    note: "Manage the featured video",
  },
  { label: "Messages", href: "/admin/messages", note: "Open the contact inbox" },
  { label: "Settings", href: "/admin/settings", note: "Manage your account" },
];

const metrics: Array<{
  label: string;
  value: keyof Pick<
    AdminDashboardData,
    | "totalProjects"
    | "publishedProjects"
    | "draftProjects"
    | "totalMessages"
    | "unreadMessages"
  >;
}> = [
  { label: "Total projects", value: "totalProjects" },
  { label: "Published projects", value: "publishedProjects" },
  { label: "Draft projects", value: "draftProjects" },
  { label: "Total messages", value: "totalMessages" },
  { label: "Unread messages", value: "unreadMessages" },
];

type DashboardState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: AdminDashboardData };

function displayDate(value?: string): string {
  if (!value || !Number.isFinite(Date.parse(value))) return "Date unavailable";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(
    new Date(value),
  );
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "The dashboard could not be loaded.";
}

export function AdminDashboard() {
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState<DashboardState>({ status: "loading" });

  useEffect(() => {
    let active = true;
    dashboardService.getDashboardData().then(
      (data) => {
        if (active) setState({ status: "ready", data });
      },
      (error: unknown) => {
        if (active) setState({ status: "error", message: errorMessage(error) });
      },
    );
    return () => {
      active = false;
    };
  }, [retryCount]);

  return (
    <section className="admin-dashboard" aria-labelledby="overview-title">
      <header className="admin-dashboard-header">
        <p className="admin-eyebrow">Your studio, in one place</p>
        <h1 id="overview-title">Good to have you back.</h1>
        <p className="admin-muted">
          A clear view of your projects, conversations, and studio tools.
        </p>
      </header>

      <nav className="admin-dashboard-shortcuts" aria-label="Studio shortcuts">
        {shortcuts.map((shortcut) => (
          <Link href={shortcut.href} key={shortcut.href}>
            <span>{shortcut.label}</span>
            <small>{shortcut.note}</small>
          </Link>
        ))}
      </nav>

      {state.status === "loading" && (
        <p className="admin-dashboard-state" role="status">
          Loading your studio overview…
        </p>
      )}
      {state.status === "error" && (
        <div className="admin-dashboard-state is-error" role="alert">
          <p>{state.message}</p>
          <button
            className="admin-dashboard-retry"
            onClick={() => {
              setState({ status: "loading" });
              setRetryCount((count) => count + 1);
            }}
          >
            Retry
          </button>
        </div>
      )}
      {state.status === "ready" && (
        <DashboardContent data={state.data} />
      )}
    </section>
  );
}

function DashboardContent({ data }: { data: AdminDashboardData }) {
  return (
    <>
      <dl className="admin-dashboard-metrics" aria-label="Studio metrics">
        {metrics.map((metric) => (
          <div key={metric.value}>
            <dt>{metric.label}</dt>
            <dd>{data[metric.value]}</dd>
          </div>
        ))}
      </dl>

      <div className="admin-dashboard-activity">
        <section aria-labelledby="recent-projects-title">
          <div className="admin-dashboard-section-heading">
            <h2 id="recent-projects-title">Recent projects</h2>
            <Link href="/admin/projects">All projects</Link>
          </div>
          {data.recentProjects.length === 0 ? (
            <p className="admin-dashboard-empty">No projects yet.</p>
          ) : (
            <ul className="admin-dashboard-list">
              {data.recentProjects.map((project) => (
                <li key={project.id}>
                  <Link href="/admin/projects">
                    <span className="admin-dashboard-item-title">
                      {project.title}
                    </span>
                    <span className="admin-dashboard-item-meta">
                      {project.status} · {displayDate(project.createdAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="recent-messages-title">
          <div className="admin-dashboard-section-heading">
            <h2 id="recent-messages-title">Recent messages</h2>
            <Link href="/admin/messages">Open inbox</Link>
          </div>
          {data.recentMessages.length === 0 ? (
            <p className="admin-dashboard-empty">No contact messages yet.</p>
          ) : (
            <ul className="admin-dashboard-list">
              {data.recentMessages.map((message) => (
                <li key={message.id}>
                  <Link href="/admin/messages">
                    <span className="admin-dashboard-item-title">
                      {message.subject}
                    </span>
                    <span className="admin-dashboard-item-meta">
                      {message.name} · {message.status} ·{" "}
                      {displayDate(message.createdAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
