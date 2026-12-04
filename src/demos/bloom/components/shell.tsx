import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { ClipboardList, Flower2, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "@/demos/bloom/lib/cart";
import { useSession, useTelegramBackButton } from "@/demos/bloom/lib/telegram";
import { cn } from "@/lib/utils";

export function AppShell() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { isAdmin } = useSession();
  const count = useCart((s) => s.items.reduce((n, i) => n + i.qty, 0));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const badge = mounted ? count : 0;
  useTelegramBackButton(pathname);

  const hideNav = pathname.startsWith("/bloom/checkout") || pathname.startsWith("/bloom/success");
  const isAdminPath = pathname.startsWith("/bloom/admin");

  return (
    <div className="flex min-h-dvh w-full justify-center bg-bg">
      <div className="relative flex min-h-dvh w-full max-w-lg flex-col bg-bg">
        <header className="sticky top-0 z-20 flex items-center gap-3 bg-bg/90 px-4 py-3 backdrop-blur-sm">
          <Link to="/bloom" className="min-w-0 flex-1">
            <p className="font-display text-xl font-medium italic leading-none text-fg">
              Bloom
            </p>
            <p className="mt-0.5 text-xs font-medium uppercase tracking-widest text-muted">
              flowers
            </p>
          </Link>
          {isAdmin ? (
            <Link
              to="/bloom/admin"
              className={cn(
                "inline-flex h-11 items-center rounded-xl px-3 text-sm font-medium",
                isAdminPath ? "bg-primary text-primary-fg" : "bg-surface text-fg shadow-(--shadow-border)",
              )}
            >
              Админка
            </Link>
          ) : null}
          <Link
            to="/bloom/cart"
            aria-label="Корзина"
            className="relative flex size-11 items-center justify-center rounded-xl bg-surface text-fg shadow-(--shadow-border)"
          >
            <ShoppingBag className="size-5" />
            {badge > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose px-1 text-xs font-semibold text-rose-fg tabular-nums">
                {badge}
              </span>
            ) : null}
          </Link>
        </header>

        <main className={cn("flex-1 px-4", hideNav ? "pb-8" : "pb-24")}>
          <Outlet />
        </main>

        {hideNav ? null : (
          <nav className="fixed bottom-0 left-1/2 z-20 w-full max-w-lg -translate-x-1/2 border-t border-border bg-surface/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1 backdrop-blur-sm">
            <ul className="grid grid-cols-3">
              <NavItem to="/bloom" icon={Flower2} label="Главная" active={pathname === "/bloom" || pathname === "/bloom/"} />
              <NavItem
                to="/bloom/cart"
                icon={ShoppingBag}
                label="Корзина"
                active={pathname === "/bloom/cart"}
                badge={badge}
              />
              <NavItem
                to="/bloom/orders"
                icon={ClipboardList}
                label="Заказы"
                active={pathname.startsWith("/bloom/orders")}
              />
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
}

function NavItem({
  to,
  icon: Icon,
  label,
  active,
  badge,
}: {
  to: "/bloom/cart" | "/bloom/orders" | "/bloom";
  icon: typeof Flower2;
  label: string;
  active: boolean;
  badge?: number;
}) {
  return (
    <li>
      <Link
        to={to}
        className={cn(
          "relative flex flex-col items-center gap-0.5 py-2 text-xs font-medium",
          active ? "text-primary" : "text-muted",
        )}
      >
        <span className="relative">
          <Icon className="size-5" />
          {badge ? (
            <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose px-1 text-xs text-rose-fg tabular-nums">
              {badge}
            </span>
          ) : null}
        </span>
        {label}
      </Link>
    </li>
  );
}
