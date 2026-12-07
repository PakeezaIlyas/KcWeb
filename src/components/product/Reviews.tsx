"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Star } from "lucide-react";
import clsx from "clsx";
import { Stars } from "@/components/ui/Stars";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/format";

type R = { id: number; name: string; rating: number; title: string; body: string; createdAt: string };

export function Reviews({ productId, reviews, rating }: { productId: number; reviews: R[]; rating: number }) {
  const [open, setOpen] = useState(false);
  const [stars, setStars] = useState(5);
  const [hover, setHover] = useState(0);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  const dist = [5, 4, 3, 2, 1].map(n => ({ n, c: reviews.filter(r => r.rating === n).length }));

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("busy"); setError("");
    const res = await fetch("/api/reviews", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, rating: stars, name: f.get("name"), title: f.get("title"), body: f.get("body") }),
    });
    const d = await res.json().catch(() => ({}));
    if (res.ok) setState("done"); else { setState("idle"); setError(d.error || "Please try again"); }
  };

  return (
    <section id="reviews" className="grid gap-12 lg:grid-cols-[360px_1fr] lg:gap-20">
      <div>
        <p className="eyebrow">Reviews</p>
        <h2 className="section-title mt-4">Client reviews</h2>
        <div className="mt-8 flex items-end gap-4">
          <span className="font-display text-6xl">{reviews.length ? rating.toFixed(1) : "–"}</span>
          <div className="pb-2"><Stars value={rating} size={16} /><p className="mt-1 text-sm text-stone">{reviews.length} review{reviews.length === 1 ? "" : "s"}</p></div>
        </div>
        <div className="mt-6 flex flex-col gap-2">
          {dist.map(d => (
            <div key={d.n} className="flex items-center gap-3 text-xs text-stone">
              <span className="w-3">{d.n}</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-beige-deep">
                <motion.span className="block h-full rounded-full bg-gold" initial={{ width: 0 }} whileInView={{ width: reviews.length ? `${(d.c / reviews.length) * 100}%` : 0 }} viewport={{ once: true }} transition={{ duration: 1 }} />
              </span>
              <span className="w-5 text-right">{d.c}</span>
            </div>
          ))}
        </div>
        <Button variant="outline" className="mt-8 w-full" onClick={() => setOpen(o => !o)}>{open ? "Close" : "Write a review"}</Button>
      </div>

      <div>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              {state === "done" ? (
                <div className="mb-10 rounded-[22px] bg-beige p-8 text-center">
                  <p className="font-display text-2xl">Thank you for your review</p>
                  <p className="mt-2 text-sm text-stone">It will appear here once our team has approved it.</p>
                </div>
              ) : (
                <form onSubmit={submit} className="mb-10 grid gap-4 rounded-[22px] border border-line bg-white p-7 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <span className="label">Your rating</span>
                    <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
                      {[1, 2, 3, 4, 5].map(n => (
                        <button type="button" key={n} onClick={() => setStars(n)} onMouseEnter={() => setHover(n)} aria-label={`${n} stars`} className="transition hover:scale-110">
                          <Star size={26} strokeWidth={1.3} className={clsx((hover || stars) >= n ? "fill-gold text-gold" : "text-beige-deep")} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <label><span className="label">Name</span><input name="name" required maxLength={60} className="field" /></label>
                  <label><span className="label">Title</span><input name="title" maxLength={100} className="field" /></label>
                  <label className="md:col-span-2"><span className="label">Review</span><textarea name="body" required minLength={10} maxLength={1500} rows={4} className="field" /></label>
                  {error && <p className="text-sm text-[#b3362f] md:col-span-2">{error}</p>}
                  <div className="md:col-span-2"><Button type="submit" disabled={state === "busy"}>{state === "busy" ? "Sending..." : "Submit review"}</Button></div>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        {reviews.length === 0 ? (
          <div className="rounded-[22px] border border-dashed border-line p-12 text-center text-stone">No reviews yet. Be the first to share your thoughts.</div>
        ) : (
          <ul className="flex flex-col">
            {reviews.map(r => (
              <li key={r.id} className="border-b border-line py-7 first:pt-0">
                <div className="flex items-center justify-between gap-4"><Stars value={r.rating} /><span className="text-xs text-stone">{formatDate(r.createdAt)}</span></div>
                {r.title && <p className="mt-3 font-display text-xl">{r.title}</p>}
                <p className="mt-2 leading-relaxed text-stone">{r.body}</p>
                <p className="mt-3 text-xs uppercase tracking-[0.16em] text-ink">{r.name}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
