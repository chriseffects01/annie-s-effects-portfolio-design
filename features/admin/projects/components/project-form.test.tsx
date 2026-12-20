import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProjectForm } from "@/features/admin/projects/components/project-form";
import { adminService } from "@/features/admin/services/admin-service";
import type { AdminProject } from "@/features/admin/services/admin-service";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/features/admin/services/admin-service", () => ({ adminService: {
  getProject: vi.fn(), createProject: vi.fn(), updateProject: vi.fn(),
} }));

const existing: AdminProject = {
  id: "0123456789abcdef01234567", title: "Studio Story", slug: "studio-story", description: "A thoughtful film.",
  category: "brand_story", year: 2025, status: "draft", featured: true, displayOrder: 0, manualPosition: 3, media: [],
};

function fillRequired() {
  fireEvent.change(screen.getByLabelText("Project title"), { target: { value: "A New Story" } });
  fireEvent.change(screen.getByLabelText("Description"), { target: { value: "A thoughtful project." } });
}

describe("ProjectForm", () => {
  beforeEach(() => { replace.mockReset(); vi.mocked(adminService.getProject).mockReset(); vi.mocked(adminService.createProject).mockReset(); vi.mocked(adminService.updateProject).mockReset(); });

  it("validates required fields, slug shape, year and optional integer manual position", async () => {
    render(<ProjectForm />);
    fireEvent.click(screen.getByRole("button", { name: "Create draft" }));
    expect(await screen.findByText("Enter a project title.")).toBeInTheDocument();
    fillRequired();
    fireEvent.change(screen.getByLabelText("URL slug"), { target: { value: "Bad Slug" } });
    fireEvent.change(screen.getByLabelText("Year (optional)"), { target: { value: "20.5" } });
    fireEvent.change(screen.getByLabelText("Manual position (optional)"), { target: { value: "1.4" } });
    fireEvent.click(screen.getByRole("button", { name: "Create draft" }));
    expect(await screen.findByText("Use lowercase letters, numbers, and single hyphens.")).toBeInTheDocument();
    expect(screen.getByText("Enter a whole year greater than zero.")).toBeInTheDocument();
    expect(screen.getByText("Enter a whole number of zero or more.")).toBeInTheDocument();
    expect(adminService.createProject).not.toHaveBeenCalled();
  });

  it("creates a draft with an automatically generated slug and navigates to edit", async () => {
    vi.mocked(adminService.createProject).mockResolvedValue(existing);
    render(<ProjectForm />);
    expect(screen.getByText(/Save this project as a draft first/)).toBeInTheDocument();
    expect(screen.getByText(/Videos: MP4, WEBM, MOV up to 100 MB/)).toBeInTheDocument();
    fillRequired();
    fireEvent.change(screen.getByLabelText("Category"), { target: { value: "campaign_film" } });
    fireEvent.change(screen.getByLabelText("Year (optional)"), { target: { value: "2026" } });
    fireEvent.click(screen.getByRole("button", { name: "Create draft" }));
    await waitFor(() => expect(adminService.createProject).toHaveBeenCalledWith({
      title: "A New Story", slug: "a-new-story", description: "A thoughtful project.", category: "campaign_film",
      year: 2026, featured: false, manualPosition: null,
    }));
    expect(replace).toHaveBeenCalledWith(`/admin/projects/${existing.id}?view=media`);
  });

  it("prevents a duplicate create while the service request is pending", async () => {
    let resolve: ((project: AdminProject) => void) | undefined;
    vi.mocked(adminService.createProject).mockReturnValue(new Promise((done) => { resolve = done; }));
    render(<ProjectForm />);
    fillRequired();
    fireEvent.click(screen.getByRole("button", { name: "Create draft" }));
    await screen.findByRole("button", { name: "Saving…" });
    expect(adminService.createProject).toHaveBeenCalledOnce();
    resolve?.(existing);
    await waitFor(() => expect(replace).toHaveBeenCalledOnce());
  });

  it("shows a create failure without clearing the entered project", async () => {
    vi.mocked(adminService.createProject).mockRejectedValue(new Error("A project with this slug already exists."));
    render(<ProjectForm />);
    fillRequired();
    fireEvent.click(screen.getByRole("button", { name: "Create draft" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("already exists");
    expect(screen.getByDisplayValue("A New Story")).toBeInTheDocument();
  });

  it("loads existing values and updates only supported editable fields", async () => {
    vi.mocked(adminService.getProject).mockResolvedValue(existing);
    vi.mocked(adminService.updateProject).mockResolvedValue({ ...existing, title: "Updated Story" });
    render(<ProjectForm id={existing.id} />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading project");
    expect(await screen.findByDisplayValue("Studio Story")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Upload & manage media" })).not.toBeInTheDocument();
    expect(screen.getByDisplayValue("studio-story")).toBeInTheDocument();
    expect(screen.getByDisplayValue("A thoughtful film.")).toBeInTheDocument();
    expect(screen.getByLabelText("Feature this project on the portfolio")).toBeChecked();
    expect(screen.getByLabelText("Manual position (optional)")).toHaveValue("3");
    fireEvent.change(screen.getByLabelText("Project title"), { target: { value: "Updated Story" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(adminService.updateProject).toHaveBeenCalledWith(existing.id, {
      title: "Updated Story", slug: "studio-story", description: "A thoughtful film.", category: "brand_story",
      year: 2025, featured: true, manualPosition: 3,
    }));
    expect(await screen.findByRole("status")).toHaveTextContent("Project changes saved.");
    expect(screen.queryByDisplayValue("Updated Story")).not.toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Upload & manage media" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit details" }));
    expect(screen.getByDisplayValue("Updated Story")).toBeInTheDocument();
  });

  it("opens the media view when the create-to-ID route carries the media mode", async () => {
    vi.mocked(adminService.getProject).mockResolvedValue(existing);
    render(<ProjectForm id={existing.id} initialView="media" />);
    expect(await screen.findByRole("heading", { name: "Upload & manage media" })).toBeInTheDocument();
    expect(screen.queryByLabelText("Project title")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit details" }));
    expect(await screen.findByDisplayValue("Studio Story")).toBeInTheDocument();
  });

  it("keeps editing data and reports a failed save", async () => {
    vi.mocked(adminService.getProject).mockResolvedValue(existing);
    vi.mocked(adminService.updateProject).mockRejectedValue(new Error("Duplicate project slug."));
    render(<ProjectForm id={existing.id} />);
    await screen.findByDisplayValue("Studio Story");
    fireEvent.change(screen.getByLabelText("Project title"), { target: { value: "Another title" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Duplicate project slug.");
    expect(screen.getByDisplayValue("Another title")).toBeInTheDocument();
  });
});
