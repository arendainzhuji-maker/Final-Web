"use client";

import { useState } from "react";

export function ProjectLightbox({
  title,
  front,
  back,
  photos = [],
}: {
  title: string;
  front: string | null;
  back: string | null;
  photos?: string[];
}) {
  const [open, setOpen] = useState<string | null>(null);
  const primary = front || back;
  if (!primary) return null;

  return (
    <div>
      <div className="cp-postcard-stage cp-postcard-stage-detail">
        <div className="cp-postcard-stack">
          {back && front ? (
            <button type="button" className="cp-postcard cp-postcard-back" onClick={() => setOpen(back)} aria-label={`Enlarge ${title} back`}>
              <img src={back} alt="" className="cp-postcard-art" />
            </button>
          ) : null}
          <button
            type="button"
            className={`cp-postcard cp-postcard-front ${back && front ? "" : "is-solo"}`}
            onClick={() => setOpen(primary)}
            aria-label={`Enlarge ${title} front`}
          >
            <img src={primary} alt="" className="cp-postcard-art" />
          </button>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-[#202820]/60">Click a postcard side to enlarge</p>

      {(front || back) && (
        <div className="mt-4 flex justify-center gap-2">
          {front ? (
            <button type="button" className="btn-line" onClick={() => setOpen(front)}>
              Front
            </button>
          ) : null}
          {back ? (
            <button type="button" className="btn-line" onClick={() => setOpen(back)}>
              Back
            </button>
          ) : null}
        </div>
      )}

      {photos.length > 0 ? (
        <div className="mt-8">
          <h2 className="font-serif text-2xl text-[#202820]">Campaign photographs</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {photos.map((src) => (
              <li key={src}>
                <button type="button" className="block w-full overflow-hidden rounded-2xl bg-[#f4f1ea]" onClick={() => setOpen(src)}>
                  <img src={src} alt="" className="aspect-[4/3] w-full object-contain" loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {open ? (
        <dialog className="offer-lightbox" open onClick={() => setOpen(null)}>
          <div className="relative max-h-[90vh] w-full max-w-4xl" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="offer-lightbox-close" onClick={() => setOpen(null)}>
              Close
            </button>
            <img src={open} alt={title} className="mx-auto max-h-[78vh] w-auto max-w-full rounded-xl bg-white object-contain" />
            {(front || back) && (
              <div className="mt-3 flex justify-center gap-2">
                {front ? (
                  <button type="button" className={open === front ? "btn" : "btn-line"} onClick={() => setOpen(front)}>
                    Front
                  </button>
                ) : null}
                {back ? (
                  <button type="button" className={open === back ? "btn" : "btn-line"} onClick={() => setOpen(back)}>
                    Back
                  </button>
                ) : null}
              </div>
            )}
          </div>
        </dialog>
      ) : null}
    </div>
  );
}
