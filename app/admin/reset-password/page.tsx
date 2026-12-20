import type { Metadata } from "next";
import { AdminPasswordResetForm } from "@/features/admin/components/admin-password-reset-form";

export const metadata: Metadata = {
  title: "Reset password | Annie Creates",
};

export default function AdminResetPasswordPage() {
  return <AdminPasswordResetForm />;
}
