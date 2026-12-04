import { createFileRoute } from "@tanstack/react-router";
import { BookingApp } from "@/demos/lumi/components/lumi/booking-app";

export const Route = createFileRoute("/lumi/")({ component: Home });

function Home() {
  return <BookingApp />;
}
