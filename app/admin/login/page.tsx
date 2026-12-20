import { AdminLoginForm } from "@/features/admin/components/admin-login-form";

function safeAdminPath(value: string | undefined): string {
  if (!value?.startsWith("/admin/") && value !== "/admin") return "/admin";
  if (value.startsWith("//")) return "/admin";
  return value;
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; reset?: string; password?: string }>;
}) {
  const params = await searchParams;
  return (
    <AdminLoginForm
      nextPath={safeAdminPath(params.next)}
      passwordResetComplete={params.reset === "success"}
      passwordChanged={params.password === "changed"}
    />
  );
}
