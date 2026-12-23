import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/showcase/home";
import { ShowcaseShell } from "@/components/showcase/shell";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <ShowcaseShell>
      <HomePage />
    </ShowcaseShell>
  );
}
