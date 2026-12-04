import { createFileRoute } from "@tanstack/react-router";
import { AdminApp } from "@/demos/forge/components/forge/admin-app";

export const Route = createFileRoute("/forge/admin")({ component: AdminPage });

function AdminPage() {
  return <AdminApp />;
}
