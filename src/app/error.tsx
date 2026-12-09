"use client";

import { useEffect } from "react";
import { RecoveryScreen } from "@/components/RecoveryScreen";

export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(
      JSON.stringify({
        scope: "root-error",
        digest: error.digest || null,
        name: error.name,
        message: error.message,
      }),
    );
  }, [error]);

  return <RecoveryScreen onRetry={reset} />;
}
