"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus } from "lucide-react";
import { slugify } from "@/lib/slug";
import { Img } from "@/components/ui/Img";
import { Badge, Btn, ConfirmBtn, Empty, Field, input, Modal, Toggle, useApi } from "./ui";
import { ImageUploader } from "./ImageUploader";

type Cat = { id: number; name: string; slug: string; description: string; image: string; visible: boolean; count: number };
type Draft = Omit<Cat, "id" | "count"> & { id?: number };

export function CategoryManager({ categories }: { categories: Cat[] }) {
  const { call, busy } = useApi();
  const [edit, setEdit] = useState<Draft | null>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setEdit(e => e && { ...e, [k]: v });
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    const { id, ...data } = edit;
    const ok = id ? await call(`/api/admin/categories/${id}`, "PATCH", data, "Category saved") : await call("/api/admin/categories", "POST", data, "Category added");
    if (ok) setEdit(null);
  };
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= categories.length) return;
    const ids = categories.map(c => c.id);
    [ids[i], ids[j]] = [ids[j], ids[i]];
    call("/api/admin/categories", "PUT", { order: ids }, "Order updated");
  };
  return (
    <>
      <div className="mb-5 flex justify-end"><Btn onClick={() => setEdit({ name: "", slug: "", description: "", image: "", visible: true })}><Plus size={16} />Add category</Btn></div>
      {categories.length === 0 ? <Empty>No categories yet.</Empty> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {categories.map((c, i) => (
            <div key={c.id} className="overflow-hidden rounded-2xl border border-black/[0.06] bg-white">
              <div className="relative aspect-[4/3] bg-beige"><Img src={c.image} alt="" fill sizes="300px" className="object-cover" /></div>
              <div className="flex flex-col gap-2 p-4">
                <div className="flex items-center justify-between gap-2"><p className="font-semibold">{c.name}</p>{!c.visible && <Badge>Hidden</Badge>}</div>
                <p className="text-xs text-stone">{c.count} product{c.count === 1 ? "" : "s"} · /{c.slug}</p>
                <div className="mt-1 flex items-center gap-1">
                  <Btn small tone="ghost" onClick={() => move(i, -1)} disabled={i === 0 || busy} aria-label="Move earlier"><ArrowUp size={14} /></Btn>
                  <Btn small tone="ghost" onClick={() => move(i, 1)} disabled={i === categories.length - 1 || busy} aria-label="Move later"><ArrowDown size={14} /></Btn>
                  <Btn small tone="light" className="ml-auto" onClick={() => setEdit({ id: c.id, name: c.name, slug: c.slug, description: c.description, image: c.image, visible: c.visible })}>Edit</Btn>
                  <ConfirmBtn small tone="ghost" className="text-red-600" message={`Delete "${c.name}"? Its ${c.count} product(s) will stay but have no category.`} onConfirm={() => call(`/api/admin/categories/${c.id}`, "DELETE", undefined, "Category deleted")}>Delete</ConfirmBtn>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Edit category" : "Add category"} wide>
        {edit && (
          <form onSubmit={save} className="grid gap-5 md:grid-cols-[240px_1fr]">
            <div><span className="mb-1.5 block text-xs font-medium text-stone">Image</span><ImageUploader single value={edit.image ? [edit.image] : []} onChange={v => set("image", v[0] || "")} /></div>
            <div className="flex flex-col gap-4">
              <Field label="Name"><input required value={edit.name} maxLength={80} onChange={e => { set("name", e.target.value); if (!edit.id) set("slug", slugify(e.target.value)); }} className={input} /></Field>
              <Field label="URL slug"><input required value={edit.slug} onChange={e => set("slug", slugify(e.target.value))} className={input} /></Field>
              <Field label="Description"><textarea rows={3} maxLength={300} value={edit.description} onChange={e => set("description", e.target.value)} className={input} /></Field>
              <Toggle checked={edit.visible} onChange={v => set("visible", v)} label="Visible on the store" />
              <Btn disabled={busy}>{busy ? "Saving..." : "Save category"}</Btn>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
