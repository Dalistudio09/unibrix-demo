import { createFileRoute, Link, Outlet, useRouterState, Navigate } from "@tanstack/react-router";
import { useSession } from "@/demos/bloom/lib/telegram";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bloom/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { isAdmin, ready } = useSession();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (!ready) {
    return <div className="h-40 animate-pulse rounded-2xl bg-border/60" />;
  }

  if (!isAdmin) {
    return <Navigate to="/bloom" />;
  }

  return (
    <div className="flex flex-col gap-5 pt-1">
      <nav className="flex gap-1 rounded-2xl bg-surface p-1 shadow-(--shadow-border)">
        <AdminTab to="/bloom/admin" label="Дашборд" active={pathname === "/bloom/admin"} />
        <AdminTab
          to="/bloom/admin/orders"
          label="Заказы"
          active={pathname.startsWith("/bloom/admin/order")}
        />
        <AdminTab
          to="/bloom/admin/products"
          label="Товары"
          active={pathname.startsWith("/bloom/admin/product")}
        />
      </nav>
      <Outlet />
    </div>
  );
}

function AdminTab({
  to,
  label,
  active,
}: {
  to: "/bloom/admin" | "/bloom/admin/orders" | "/bloom/admin/products";
  label: string;
  active: boolean;
}) {
  return (
    <Link
      to={to}
      className={cn(
        "flex h-10 flex-1 items-center justify-center rounded-xl text-sm font-medium",
        active ? "bg-primary text-primary-fg" : "text-muted",
      )}
    >
      {label}
    </Link>
  );
}
