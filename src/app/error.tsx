"use client";

import { useEffect } from "react";
import { RecoveryScreen } from "@/components/RecoveryScreen";

export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[root-error]", error.digest || error.message);
  }, [error]);

  return <RecoveryScreen onRetry={reset} />;
}
