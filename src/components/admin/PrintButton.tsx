"use client";

export function PrintButton() {
  return <button onClick={() => window.print()} className="inline-flex h-10 items-center rounded-xl border border-black/10 bg-white px-4 text-sm hover:border-black/30">Print</button>;
}
