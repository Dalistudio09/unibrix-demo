import { createFileRoute } from "@tanstack/react-router";
import { BookingApp } from "@/demos/forge/components/forge/booking-app";

export const Route = createFileRoute("/forge/")({ component: Home });

function Home() {
  return <BookingApp />;
}
