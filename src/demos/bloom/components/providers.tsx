import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { SessionProvider } from "@/demos/bloom/lib/telegram";

function makeClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 20_000, retry: 1, refetchOnWindowFocus: false },
    },
  });
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [client] = useState(makeClient);
  return (
    <QueryClientProvider client={client}>
      <SessionProvider>
        {children}
        <Toaster
          position="top-center"
          duration={2200}
          toastOptions={{
            className: "font-sans bg-surface text-fg shadow-(--shadow-border) rounded-xl",
          }}
        />
      </SessionProvider>
    </QueryClientProvider>
  );
}
