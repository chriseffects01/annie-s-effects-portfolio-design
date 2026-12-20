import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MediaLibrary, formatMediaDate } from "@/features/admin/media/components/media-library";
import { mediaService } from "@/features/admin/media/services/media-service";

vi.mock("@/features/admin/media/services/media-service", () => ({ mediaService: {
  listMediaLibrary: vi.fn(), listProjectOptions: vi.fn(),
} }));

const attached = [
  { id: "m1", projectId: "p1", projectTitle: "Zebra", type: "image" as const, secureUrl: "https://example.com/a.jpg", altText: "Cover", uploadedAt: "2026-05-03T11:15:00.000Z", displayOrder: 0 },
  { id: "m2", projectId: "p2", projectTitle: "Amber", type: "video" as const, secureUrl: "https://example.com/b.mp4", uploadedAt: null, displayOrder: 0 },
];
const page = (items = attached, current = 1, total = items.length) => ({ items, pagination: { page: current, limit: 18, total } });

describe("MediaLibrary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(mediaService.listMediaLibrary).mockResolvedValue(page());
    vi.mocked(mediaService.listProjectOptions).mockResolvedValue([{ id: "p1", title: "Zebra" }, { id: "p2", title: "Amber" }]);
  });

  it("requests newest media first and displays known and unknown dates honestly", async () => {
    render(<MediaLibrary />);
    expect(await screen.findByText("May 3, 2026")).toBeInTheDocument();
    expect(screen.getByText("Date unavailable")).toBeInTheDocument();
    expect(screen.getByText(/Attached project media only/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Upload media to a project" })).toHaveAttribute("href", "/admin/projects?media=select");
    expect(mediaService.listMediaLibrary).toHaveBeenCalledWith({ page: 1, limit: 18, sort: "newest" });
  });

  it("requests oldest first and forwards type and project filters to the backend", async () => {
    const user = userEvent.setup();
    render(<MediaLibrary />);
    await screen.findByText("May 3, 2026");
    await user.selectOptions(screen.getByLabelText("Upload date"), "oldest");
    await waitFor(() => expect(mediaService.listMediaLibrary).toHaveBeenLastCalledWith({ page: 1, limit: 18, sort: "oldest" }));
    await user.selectOptions(screen.getByLabelText("Media type"), "video");
    await waitFor(() => expect(mediaService.listMediaLibrary).toHaveBeenLastCalledWith({ page: 1, limit: 18, sort: "oldest", type: "video" }));
    await user.selectOptions(screen.getByLabelText("Project"), "p2");
    await waitFor(() => expect(mediaService.listMediaLibrary).toHaveBeenLastCalledWith({ page: 1, limit: 18, sort: "oldest", projectId: "p2", type: "video" }));
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  });

  it("uses backend pagination and resets to page one when sorting changes", async () => {
    const user = userEvent.setup();
    vi.mocked(mediaService.listMediaLibrary).mockImplementation(async ({ page: pageNumber = 1 } = {}) =>
      page(pageNumber === 1 ? attached.slice(0, 1) : attached.slice(1), pageNumber, 19));
    render(<MediaLibrary />);
    await screen.findByText("May 3, 2026");
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(mediaService.listMediaLibrary).toHaveBeenLastCalledWith({ page: 2, limit: 18, sort: "newest" }));
    expect(await screen.findByRole("link", { name: "Manage project media" })).toHaveAttribute("href", "/admin/projects/p2?view=media");
    await user.selectOptions(screen.getByLabelText("Upload date"), "oldest");
    await waitFor(() => expect(mediaService.listMediaLibrary).toHaveBeenLastCalledWith({ page: 1, limit: 18, sort: "oldest" }));
  });

  it("shows loading, error, retry and empty states", async () => {
    let finish!: (result: ReturnType<typeof page>) => void;
    vi.mocked(mediaService.listMediaLibrary).mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    render(<MediaLibrary />);
    expect(screen.getByText("Loading attached media")).toBeInTheDocument();
    finish(page([], 1, 0));
    expect(await screen.findByText("No attached media yet.")).toBeInTheDocument();
  });

  it("retries a failed media request", async () => {
    const user = userEvent.setup();
    vi.mocked(mediaService.listMediaLibrary).mockRejectedValueOnce(new Error("Offline")).mockResolvedValueOnce(page([], 1, 0));
    render(<MediaLibrary />);
    expect(await screen.findByText("Offline")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(screen.getByText("No attached media yet.")).toBeInTheDocument());
  });

  it("renders an honest fallback for invalid legacy dates", () => {
    expect(formatMediaDate(null)).toBe("Date unavailable");
    expect(formatMediaDate("not-a-date")).toBe("Date unavailable");
  });
});
