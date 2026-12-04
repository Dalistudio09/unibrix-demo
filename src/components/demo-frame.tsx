import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

export function DemoFrame({
  slug,
  children,
  telegramBack = false,
}: {
  slug: string;
  children: ReactNode;
  telegramBack?: boolean;
}) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    if (!telegramBack) return;
    const back = window.Telegram?.WebApp?.BackButton;
    if (!back) return;
    const atHome = pathname === `/${slug}` || pathname === `/${slug}/`;
    if (!atHome) {
      back.hide();
      return;
    }
    const go = () => {
      void navigate({ to: "/" });
    };
    back.show();
    back.onClick(go);
    return () => {
      back.offClick(go);
      back.hide();
    };
  }, [navigate, pathname, slug, telegramBack]);

  return (
    <div className={`demo-${slug} min-h-dvh`}>
      <Link to="/lead" className="unibrix-cta">
        Хочу такое для своего бизнеса
      </Link>
      {children}
    </div>
  );
}
