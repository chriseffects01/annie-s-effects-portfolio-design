import type { Metadata } from "next";
import { AdminPasswordResetRequestForm } from "@/features/admin/components/admin-password-reset-request-form";

export const metadata: Metadata = {
  title: "Password recovery | Annie Creates",
};

export default function AdminForgotPasswordPage() {
  return <AdminPasswordResetRequestForm />;
}
