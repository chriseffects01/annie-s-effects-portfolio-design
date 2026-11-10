"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { submitContact } from "@/features/contact/services/contact-api";
import type {
  ContactToastState,
  PendingContactSubmission,
} from "@/features/contact/types";

export function useContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [pendingSubmission, setPendingSubmission] =
    useState<PendingContactSubmission | null>(null);
  const [toast, setToast] = useState<ContactToastState | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const submitting = useRef(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || isConfirmationOpen) return;

    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    setPendingSubmission({
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      subject: String(formData.get("subject") ?? ""),
      message: String(formData.get("message") ?? ""),
      website: String(formData.get("website") ?? ""),
    });
    setToast(null);
    setIsConfirmationOpen(true);
  }

  function handleConfirmationChange(open: boolean) {
    setIsConfirmationOpen(open);
    if (!open) setPendingSubmission(null);
  }

  async function confirmAndSend() {
    if (!pendingSubmission || submitting.current) return;

    const submission = pendingSubmission;
    submitting.current = true;
    setIsSubmitting(true);
    setToast(null);
    setIsConfirmationOpen(false);
    setPendingSubmission(null);

    try {
      await submitContact(submission);
      setToast({
        kind: "success",
        message: "Thank you for reaching out. Your message has been received.",
      });
      formRef.current?.reset();
    } catch (error) {
      setToast({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : "We could not reach the server. Please try again or use one of the direct contact options below.",
      });
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  }

  return {
    confirmAndSend,
    formRef,
    handleConfirmationChange,
    handleSubmit,
    isConfirmationOpen,
    isSubmitting,
    pendingSubmission,
    setToast,
    toast,
  };
}
