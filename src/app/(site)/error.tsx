"use client";

import { useEffect } from "react";
import { RecoveryScreen } from "@/components/RecoveryScreen";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[site-error]", error.digest || error.message);
  }, [error]);

  return <RecoveryScreen onRetry={reset} />;
}
