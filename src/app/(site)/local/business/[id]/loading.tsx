export default function BusinessProfileLoading() {
  return (
    <main className="shell mx-auto max-w-[760px] px-4 pb-16 pt-8">
      <div className="h-4 w-40 animate-pulse rounded-full bg-[#ddd2bc]/70" />
      <div className="mt-5 aspect-[16/10] animate-pulse rounded-[0.35rem] bg-[#e7eee4]" />
      <div className="mx-auto mt-8 h-10 w-64 max-w-full animate-pulse rounded-full bg-[#f4f1ea]" />
      <div className="mx-auto mt-4 h-4 w-full max-w-md animate-pulse rounded-full bg-[#e7eee4]" />
      <div className="mx-auto mt-8 flex max-w-sm gap-3">
        <div className="h-12 flex-1 animate-pulse rounded-full bg-[#173d2b]/15" />
        <div className="h-12 flex-1 animate-pulse rounded-full bg-[#ddd2bc]/60" />
      </div>
    </main>
  );
}
