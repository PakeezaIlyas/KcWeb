"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, RefreshCw, Trash2 } from "lucide-react";
import clsx from "clsx";
import { Img } from "@/components/ui/Img";
import { useToast } from "./ui";

export async function uploadFiles(files: File[]): Promise<string[]> {
  const fd = new FormData();
  files.forEach(f => fd.append("files", f));
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(d.error || "Upload failed");
  return d.urls as string[];
}

/** Multiple images: upload any number, reorder (first = cover), replace or remove. */
export function ImageUploader({ value, onChange, single }: { value: string[]; onChange: (v: string[]) => void; single?: boolean }) {
  const toast = useToast();
  const add = useRef<HTMLInputElement>(null);
  const replace = useRef<HTMLInputElement>(null);
  const [replacing, setReplacing] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);

  const upload = async (files: File[], at?: number) => {
    if (!files.length) return;
    setBusy(true);
    try {
      const urls = await uploadFiles(single ? files.slice(0, 1) : files);
      if (at != null) onChange(value.map((v, i) => (i === at ? urls[0] : v)));
      else onChange(single ? urls.slice(0, 1) : [...value, ...urls]);
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy(false);
      setReplacing(null);
    }
  };
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div>
      <div className={clsx("grid gap-3", single ? "grid-cols-1" : "grid-cols-2 sm:grid-cols-4")}>
        {value.map((src, i) => (
          <div key={src + i} className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-beige ring-1 ring-black/5">
            <Img src={src} alt="" fill sizes="200px" className="object-cover" />
            {i === 0 && !single && <span className="absolute left-2 top-2 rounded-full bg-ink px-2 py-0.5 text-[10px] font-medium text-white">Cover</span>}
            <div className="absolute inset-x-2 bottom-2 flex justify-center gap-1 opacity-0 transition group-hover:opacity-100 max-md:opacity-100">
              {!single && <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="grid h-8 w-8 place-items-center rounded-lg bg-white/90 disabled:opacity-40" aria-label="Move left"><ArrowLeft size={14} /></button>}
              <button type="button" onClick={() => { setReplacing(i); replace.current?.click(); }} className="grid h-8 w-8 place-items-center rounded-lg bg-white/90" aria-label="Replace image" title="Replace">
                {busy && replacing === i ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              </button>
              <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} className="grid h-8 w-8 place-items-center rounded-lg bg-white/90 text-red-600" aria-label="Remove image"><Trash2 size={14} /></button>
              {!single && <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="grid h-8 w-8 place-items-center rounded-lg bg-white/90 disabled:opacity-40" aria-label="Move right"><ArrowRight size={14} /></button>}
            </div>
          </div>
        ))}
        {(!single || value.length === 0) && (
          <button type="button" onClick={() => add.current?.click()}
            onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
            onDrop={e => { e.preventDefault(); setDrag(false); upload([...e.dataTransfer.files].filter(f => f.type.startsWith("image/"))); }}
            className={clsx("flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed text-sm text-stone transition",
              drag ? "border-gold bg-gold/10" : "border-black/15 hover:border-gold hover:text-ink")}>
            {busy && replacing == null ? <Loader2 size={22} className="animate-spin" /> : <ImagePlus size={22} />}
            <span>{busy && replacing == null ? "Uploading..." : single ? "Upload image" : "Add images"}</span>
            <span className="text-[11px] text-stone/70">or drop files here</span>
          </button>
        )}
      </div>
      <input ref={add} type="file" accept="image/*" multiple={!single} hidden onChange={e => { upload([...(e.target.files || [])]); e.target.value = ""; }} />
      <input ref={replace} type="file" accept="image/*" hidden onChange={e => { upload([...(e.target.files || [])], replacing ?? undefined); e.target.value = ""; }} />
    </div>
  );
}
