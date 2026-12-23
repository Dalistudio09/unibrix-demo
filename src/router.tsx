import { createRouter } from "@tanstack/react-router";
import { AppErrorComponent } from "@/lib/error-component";
import { ShowcaseShell, ShowcaseStatus } from "@/components/showcase/shell";
import { Button } from "@/components/showcase/button";
import { Link } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

function NotFound() {
  return (
    <ShowcaseShell>
      <ShowcaseStatus
        title="Страница не найдена"
        text="Такого экрана нет. Вернитесь на главную Unibrix."
        action={
          <Button asChild>
            <Link to="/">На главную</Link>
          </Button>
        }
      />
    </ShowcaseShell>
  );
}

export function getRouter() {
  return createRouter({
    routeTree,
    defaultErrorComponent: AppErrorComponent,
    defaultNotFoundComponent: NotFound,
  });
}
