"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import type { Banner } from "@/db/schema";
import { Img } from "@/components/ui/Img";
import { Badge, Btn, Card, ConfirmBtn, Field, input, Modal, Toggle, useApi } from "./ui";
import { ImageUploader } from "./ImageUploader";

type Placement = Banner["placement"];
const INFO: Record<Placement, { title: string; hint: string; fields: boolean }> = {
  hero: { title: "Homepage hero slider", hint: "Full-screen slides at the top of the homepage. Use wide, high-quality photos.", fields: true },
  promo: { title: "Promotional banners", hint: "Large image-and-text banners further down the homepage.", fields: true },
  instagram: { title: "Instagram gallery", hint: "Square images shown in the Instagram section. Add a post link to each, or leave empty to link to your profile.", fields: false },
};
type Draft = Omit<Banner, "id" | "sortOrder"> & { id?: number };

export function BannerManager({ banners }: { banners: Banner[] }) {
  const { call, busy } = useApi();
  const [edit, setEdit] = useState<Draft | null>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setEdit(e => e && { ...e, [k]: v });
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    const { id, ...data } = edit;
    const ok = id ? await call(`/api/admin/banners/${id}`, "PATCH", data, "Banner saved, live now") : await call("/api/admin/banners", "POST", data, "Banner added");
    if (ok) setEdit(null);
  };
  const move = (list: Banner[], i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const ids = list.map(b => b.id);
    [ids[i], ids[j]] = [ids[j], ids[i]];
    call("/api/admin/banners", "PUT", { order: ids }, "Order updated");
  };

  return (
    <div className="flex flex-col gap-6">
      {(Object.keys(INFO) as Placement[]).map(p => {
        const list = banners.filter(b => b.placement === p);
        return (
          <Card key={p} title={INFO[p].title} action={<Btn small onClick={() => setEdit({ placement: p, title: "", subtitle: "", image: "", link: "", ctaLabel: "", active: true })}><Plus size={14} />Add</Btn>}>
            <p className="-mt-3 mb-5 text-sm text-stone">{INFO[p].hint}</p>
            {list.length === 0 ? <p className="rounded-xl border border-dashed border-black/10 py-8 text-center text-sm text-stone">Nothing here yet. This section is hidden on the store until you add one.</p> : (
              <div className={p === "instagram" ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" : "grid gap-3 md:grid-cols-2 xl:grid-cols-3"}>
                {list.map((b, i) => (
                  <div key={b.id} className="overflow-hidden rounded-xl border border-black/[0.06] bg-white">
                    <div className={`relative bg-beige ${p === "instagram" ? "aspect-square" : "aspect-[16/9]"}`}>
                      <Img src={b.image} alt="" fill sizes="400px" className="object-cover" />
                      {!b.active && <span className="absolute inset-0 grid place-items-center bg-white/70"><Badge>Hidden</Badge></span>}
                    </div>
                    <div className="flex flex-col gap-2 p-3">
                      {INFO[p].fields && <p className="truncate text-sm font-medium">{b.title || "Untitled"}</p>}
                      <div className="flex items-center gap-1">
                        <Btn small tone="ghost" onClick={() => move(list, i, -1)} disabled={i === 0 || busy} aria-label="Move up"><ArrowUp size={14} /></Btn>
                        <Btn small tone="ghost" onClick={() => move(list, i, 1)} disabled={i === list.length - 1 || busy} aria-label="Move down"><ArrowDown size={14} /></Btn>
                        <Btn small tone="light" className="ml-auto" onClick={() => setEdit({ ...b })}>Edit</Btn>
                        <ConfirmBtn small tone="ghost" className="text-red-600" message="Delete this banner?" onConfirm={() => call(`/api/admin/banners/${b.id}`, "DELETE", undefined, "Banner deleted")}>Delete</ConfirmBtn>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        );
      })}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit banner" : "Add banner"} wide>
        {edit && (
          <form onSubmit={save} className="grid gap-5 md:grid-cols-[260px_1fr]">
            <div><span className="mb-1.5 block text-xs font-medium text-stone">Image</span><ImageUploader single value={edit.image ? [edit.image] : []} onChange={v => set("image", v[0] || "")} /></div>
            <div className="flex flex-col gap-4">
              {INFO[edit.placement].fields && <>
                <Field label="Headline"><input value={edit.title} onChange={e => set("title", e.target.value)} maxLength={120} className={input} /></Field>
                <Field label="Text"><textarea rows={3} value={edit.subtitle} onChange={e => set("subtitle", e.target.value)} maxLength={300} className={input} /></Field>
                <Field label="Button label"><input value={edit.ctaLabel} onChange={e => set("ctaLabel", e.target.value)} maxLength={40} className={input} placeholder="Shop Now" /></Field>
              </>}
              <Field label="Link" hint={'A page like /shop?category=perfumes, a full URL, or "whatsapp" to open a WhatsApp chat'}><input value={edit.link} onChange={e => set("link", e.target.value)} maxLength={300} className={input} /></Field>
              <Toggle checked={edit.active} onChange={v => set("active", v)} label="Show on the store" />
              <Btn disabled={busy || !edit.image}>{busy ? "Saving..." : "Save banner"}</Btn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
