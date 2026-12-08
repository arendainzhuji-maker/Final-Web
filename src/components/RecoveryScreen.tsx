"use client";

import Link from "next/link";

export function RecoveryScreen({
  onRetry,
  localHref = "/local",
}: {
  onRetry?: () => void;
  localHref?: string;
}) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <p className="font-serif text-xl font-semibold tracking-tight text-[#255b39]">
        Last Stop <span className="text-[#173d2b]">Mail</span>
      </p>
      <h1 className="mt-4 font-serif text-3xl leading-tight text-[#202820] md:text-4xl">Something didn’t load quite right.</h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-[#202820]/75">
        Please try again or continue exploring your community.
      </p>
      <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:justify-center">
        {onRetry ? (
          <button type="button" className="btn w-full sm:w-auto" onClick={onRetry}>
            Try Again
          </button>
        ) : (
          <Link href="." className="btn w-full sm:w-auto">
            Try Again
          </Link>
        )}
        <Link href={localHref} className="btn-line w-full sm:w-auto">
          Back to Local Businesses
        </Link>
      </div>
    </main>
  );
}
