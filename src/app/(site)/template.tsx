"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

const PAGE_MS = 280;

export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const childrenRef = useRef(children);
  const currentRef = useRef({ path: pathname, node: children });
  const [leaving, setLeaving] = useState<{ path: string; node: ReactNode } | null>(null);

  childrenRef.current = children;
  if (currentRef.current.path === pathname) {
    currentRef.current.node = children;
  }

  useLayoutEffect(() => {
    if (currentRef.current.path === pathname) return;

    const previous = currentRef.current;
    currentRef.current = { path: pathname, node: childrenRef.current };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLeaving(null);
      return;
    }

    setLeaving(previous);
    const timeout = window.setTimeout(() => setLeaving(null), PAGE_MS + 40);
    return () => window.clearTimeout(timeout);
  }, [pathname]);

  return (
    <div className="page-stage">
      <div key={pathname} className="page-enter">
        {children}
      </div>
      {leaving ? (
        <div
          key={leaving.path}
          className="page-leave"
          aria-hidden
          inert
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) setLeaving(null);
          }}
        >
          {leaving.node}
        </div>
      ) : null}
    </div>
  );
}
