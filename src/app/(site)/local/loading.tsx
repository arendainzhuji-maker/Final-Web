export default function LocalLoading() {
  return (
    <main className="shell mx-auto max-w-[960px] px-4 py-16">
      <div className="mx-auto h-3 w-40 animate-pulse rounded-full bg-[#ddd2bc]/70" />
      <div className="mx-auto mt-6 h-10 w-72 max-w-full animate-pulse rounded-full bg-[#e7eee4]" />
      <div className="mx-auto mt-4 h-4 w-full max-w-md animate-pulse rounded-full bg-[#f4f1ea]" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <div className="aspect-[4/3] animate-pulse rounded-[0.35rem] bg-[#e7eee4]" />
        <div className="aspect-[4/3] animate-pulse rounded-[0.35rem] bg-[#e7eee4]" />
      </div>
    </main>
  );
}
