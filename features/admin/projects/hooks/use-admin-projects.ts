"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adminService } from "@/features/admin/services/admin-service";
import type { AdminProject, ProjectCategory, ProjectStatus } from "@/features/admin/services/admin-service";

export const projectCategories: Array<{ value: ProjectCategory; label: string }> = [
  { value: "brand_story", label: "Brand Story" },
  { value: "social_direction", label: "Social Direction" },
  { value: "campaign_film", label: "Campaign Film" },
  { value: "editorial", label: "Editorial" },
];

export function useAdminProjects() {
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setError(null);
    try {
      setProjects(await adminService.listAllProjects());
    } catch (reason) {
      setLoadError(reason instanceof Error ? reason.message : "Projects could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    adminService.listAllProjects()
      .then((items) => { if (active) setProjects(items); })
      .catch((reason: unknown) => { if (active) setLoadError(reason instanceof Error ? reason.message : "Projects could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const actions = useMemo(() => ({
    async update(id: string, input: Parameters<typeof adminService.updateProject>[1], message: string) {
      setPendingId(id); setError(null); setNotice(null);
      try {
        const project = await adminService.updateProject(id, input);
        setProjects((items) => items.map((item) => item.id === id ? project : item)
          .sort((left, right) => {
            const leftManual = left.manualPosition ?? null;
            const rightManual = right.manualPosition ?? null;
            if (leftManual !== null && rightManual !== null)
              return leftManual - rightManual || left.id.localeCompare(right.id);
            if (leftManual !== null) return -1;
            if (rightManual !== null) return 1;
            const leftDate = left.publishedAt ? Date.parse(left.publishedAt) : 0;
            const rightDate = right.publishedAt ? Date.parse(right.publishedAt) : 0;
            return rightDate - leftDate || left.id.localeCompare(right.id);
          }));
        setNotice(message);
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "The project could not be updated.");
      } finally { setPendingId(null); }
    },
    async publish(project: AdminProject) {
      setPendingId(project.id); setError(null); setNotice(null);
      try {
        const updated = project.status === "draft"
          ? await adminService.publishProject(project.id)
          : await adminService.unpublishProject(project.id);
        setProjects((items) => items.map((item) => item.id === project.id ? updated : item));
        setNotice(updated.status === "published" ? "Project published." : "Project returned to drafts.");
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "The publication status could not be changed.");
      } finally { setPendingId(null); }
    },
    async remove(id: string) {
      setPendingId(id); setError(null); setNotice(null);
      try {
        await adminService.deleteProject(id);
        setProjects((items) => items.filter((item) => item.id !== id));
        setNotice("Project removed from the active portfolio.");
        return true;
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "The project could not be deleted.");
        return false;
      } finally { setPendingId(null); }
    },
  }), []);

  return { projects, loading, error, loadError, notice, pendingId, reload, setNotice, ...actions };
}

export type ProjectListFilters = { search: string; status: "all" | ProjectStatus; category: "all" | ProjectCategory };
