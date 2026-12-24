"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";

export default function Providers({ children }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 1000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <MotionConfig reducedMotion="user">
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                border: "3px solid #111111",
                borderRadius: "4px",
                boxShadow: "4px 4px 0px #111111",
                background: "#FFFDF5",
                color: "#111111",
                fontFamily: "var(--font-space-grotesk), sans-serif",
                fontWeight: 600,
              },
            }}
          />
        </MotionConfig>
      </QueryClientProvider>
    </SessionProvider>
  );
}

