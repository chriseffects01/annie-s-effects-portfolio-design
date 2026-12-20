import type { Metadata } from "next";
import { AdminEmailVerification } from "@/features/admin/components/admin-email-verification";

export const metadata: Metadata = {
  title: "Verify email | Annie Creates",
};

export default function AdminVerifyEmailPage() {
  return <AdminEmailVerification />;
}
