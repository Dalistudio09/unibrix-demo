import { createFileRoute } from "@tanstack/react-router";
import { OrderApp } from "@/demos/saffron/components/saffron/order-app";

export const Route = createFileRoute("/saffron/")({ component: Home });

function Home() {
  return <OrderApp />;
}
