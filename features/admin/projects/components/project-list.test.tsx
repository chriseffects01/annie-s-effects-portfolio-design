import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProjectList } from "@/features/admin/projects/components/project-list";
import { adminService } from "@/features/admin/services/admin-service";
import type { AdminProject } from "@/features/admin/services/admin-service";

vi.mock("@/features/admin/services/admin-service", () => ({ adminService: {
  listAllProjects: vi.fn(), updateProject: vi.fn(), publishProject: vi.fn(), unpublishProject: vi.fn(), deleteProject: vi.fn(),
} }));

function project(index: number, overrides: Partial<AdminProject> = {}): AdminProject {
  return {
    id: `project-${index}`, title: `Project ${index}`, slug: `project-${index}`, description: "Story",
    category: "brand_story", status: "draft", featured: false, displayOrder: index, media: [], ...overrides,
  };
}
function load(items: AdminProject[]) { vi.mocked(adminService.listAllProjects).mockResolvedValue(items); }

describe("ProjectList", () => {
  beforeEach(() => { vi.mocked(adminService.listAllProjects).mockReset(); vi.mocked(adminService.updateProject).mockReset(); vi.mocked(adminService.publishProject).mockReset(); vi.mocked(adminService.unpublishProject).mockReset(); vi.mocked(adminService.deleteProject).mockReset(); });

  it("shows a loading state before the project response arrives", async () => {
    let resolve: ((items: AdminProject[]) => void) | undefined;
    vi.mocked(adminService.listAllProjects).mockReturnValue(new Promise((done) => { resolve = done; }));
    render(<ProjectList />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading projects");
    resolve?.([project(1)]);
    expect(await screen.findByText("Project 1")).toBeInTheDocument();
  });

  it("shows the empty state when no projects have been created", async () => {
    load([]);
    render(<ProjectList />);
    expect(await screen.findByText("No projects yet.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Create first project" })).toHaveAttribute("href", "/admin/projects/new");
  });

  it("searches titles, filters status and category, and paginates results", async () => {
    load([
      ...Array.from({ length: 13 }, (_, index) => project(index + 1, { title: index === 12 ? "Editorial finish" : `Campaign ${index + 1}`, status: index === 0 ? "published" : "draft", category: index === 12 ? "editorial" : "campaign_film" })),
    ]);
    render(<ProjectList />);
    expect(await screen.findByText("Campaign 1")).toBeInTheDocument();
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Editorial finish")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("searchbox", { name: "Search titles" }), { target: { value: "editorial" } });
    expect(screen.getByText("Editorial finish")).toBeInTheDocument();
    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "published" } });
    expect(screen.getByText("No matching projects.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    fireEvent.change(screen.getByLabelText("Category"), { target: { value: "editorial" } });
    expect(screen.getByText("Editorial finish")).toBeInTheDocument();
  });

  it("offers retry on API failure", async () => {
    vi.mocked(adminService.listAllProjects).mockRejectedValueOnce(new Error("Connection failed"));
    load([project(1)]);
    render(<ProjectList />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Connection failed");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Project 1")).toBeInTheDocument();
  });

  it("persists featuring and uses the dedicated publication operation", async () => {
    const draft = project(1);
    load([draft]);
    vi.mocked(adminService.updateProject).mockResolvedValue({ ...draft, featured: true });
    vi.mocked(adminService.publishProject).mockResolvedValue({ ...draft, status: "published" });
    render(<ProjectList />);
    await screen.findByText("Project 1");
    fireEvent.click(screen.getByRole("checkbox", { name: "Featured" }));
    await waitFor(() => expect(adminService.updateProject).toHaveBeenCalledWith(draft.id, { featured: true }));
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    await waitFor(() => expect(adminService.publishProject).toHaveBeenCalledWith(draft.id));
    expect(await screen.findByText("published", { selector: ".project-status" })).toBeInTheDocument();
  });

  it("provides authenticated preview actions for drafts", async () => {
    const draft = project(1);
    load([draft]);
    render(<ProjectList />);
    await screen.findByText("Project 1");
    const preview = screen.getByRole("link", { name: "Preview" });
    expect(preview).toHaveAttribute(
      "href",
      "/admin/projects/project-1/preview",
    );
    expect(preview).not.toHaveAttribute("target");
  });

  it("offers project-specific media selection without replacing Edit", async () => {
    const draft = project(1);
    load([draft]);
    render(<ProjectList mediaSelect />);
    await screen.findByText("Project 1");
    expect(screen.getByRole("link", { name: "Manage media" })).toHaveAttribute(
      "href",
      "/admin/projects/project-1?view=media",
    );
    expect(screen.getByRole("link", { name: "Project 1" })).toHaveAttribute(
      "href",
      "/admin/projects/project-1?view=media",
    );
    expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute(
      "href",
      "/admin/projects/project-1",
    );
  });

  it("keeps draft and feature state unchanged when an action fails", async () => {
    const draft = project(2);
    load([draft]);
    vi.mocked(adminService.updateProject).mockRejectedValue(new Error("Update conflict"));
    vi.mocked(adminService.publishProject).mockRejectedValue(new Error("Add at least one valid media item before publishing."));
    render(<ProjectList />);
    await screen.findByText("Project 2");
    fireEvent.click(screen.getByRole("checkbox", { name: "Featured" }));
    await screen.findByRole("alert");
    expect(screen.getByRole("checkbox", { name: "Featured" })).not.toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    await waitFor(() => expect(adminService.publishProject).toHaveBeenCalledWith(draft.id));
    expect(await screen.findByRole("alert")).toHaveTextContent("Add at least one valid media item");
    expect(screen.getByText("draft", { selector: ".project-status" })).toBeInTheDocument();
  });

  it("requires confirmation for deletion and retains the row when deletion fails", async () => {
    const existing = project(1);
    load([existing]);
    vi.mocked(adminService.deleteProject).mockRejectedValue(new Error("Deletion failed"));
    render(<ProjectList />);
    await screen.findByText("Project 1");
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByRole("dialog")).toHaveTextContent("removed from the active portfolio");
    fireEvent.click(screen.getByRole("button", { name: "Remove project" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Deletion failed");
    expect(screen.getByText("Project 1")).toBeInTheDocument();
    vi.mocked(adminService.deleteProject).mockResolvedValue({ message: "Deleted" });
    fireEvent.click(screen.getByRole("button", { name: "Remove project" }));
    await waitFor(() => expect(screen.queryByText("Project 1")).not.toBeInTheDocument());
  });
});
