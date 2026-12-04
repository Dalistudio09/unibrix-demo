import { createFileRoute } from "@tanstack/react-router";
import { AdminApp } from "@/demos/lumi/components/lumi/admin-app";

export const Route = createFileRoute("/lumi/admin")({ component: AdminPage });

function AdminPage() {
  return <AdminApp />;
}
