"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { adminService } from "@/features/admin/services/admin-service";
import type { AdminProject, AdminProjectInput, AdminProjectUpdate } from "@/features/admin/services/admin-service";

export function useProjectEditor(id?: string) {
  const [project, setProject] = useState<AdminProject | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const submitting = useRef(false);

  const reload = useCallback(async () => {
    if (!id) return;
    setLoading(true); setLoadError(null);
    try { setProject(await adminService.getProject(id)); }
    catch (reason) { setLoadError(reason instanceof Error ? reason.message : "Project could not be loaded."); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    adminService.getProject(id)
      .then((item) => { if (active) setProject(item); })
      .catch((reason: unknown) => { if (active) setLoadError(reason instanceof Error ? reason.message : "Project could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const save = useCallback(async (input: AdminProjectInput | AdminProjectUpdate) => {
    if (submitting.current) return null;
    submitting.current = true;
    setSaving(true); setError(null); setErrorCode(null); setNotice(null);
    try {
      const updated = id
        ? await adminService.updateProject(id, input as AdminProjectUpdate)
        : await adminService.createProject(input as AdminProjectInput);
      setProject(updated);
      setNotice(id ? "Project changes saved." : "Draft project created.");
      return updated;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Project could not be saved.");
      setErrorCode(typeof reason === "object" && reason !== null && "code" in reason && typeof reason.code === "string" ? reason.code : null);
      return null;
    } finally { submitting.current = false; setSaving(false); }
  }, [id]);

  return { project, loading, loadError, error, errorCode, saving, notice, setNotice, save, reload };
}
