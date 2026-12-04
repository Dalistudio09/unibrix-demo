import { createFileRoute } from "@tanstack/react-router";
import { AdminApp } from "@/demos/saffron/components/saffron/admin-app";

export const Route = createFileRoute("/saffron/admin")({ component: AdminPage });

function AdminPage() {
  return <AdminApp />;
}
