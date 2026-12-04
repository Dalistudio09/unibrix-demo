import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/aroma/admin/products")({
  component: AdminProductsLayout,
});

function AdminProductsLayout() {
  return <Outlet />;
}
