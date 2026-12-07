"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import type { Product } from "@/db/schema";
import { slugify } from "@/lib/slug";
import { Btn, Card, ConfirmBtn, Field, input, Toggle, useApi } from "./ui";
import { ImageUploader } from "./ImageUploader";

type Cat = { id: number; name: string };
type FormState = Omit<Product, "id" | "createdAt" | "updatedAt" | "salePrice" | "categoryId"> & { salePrice: string; categoryId: string; priceText: string; stockText: string };

export function ProductForm({ product, categories, canDelete }: { product?: Product; categories: Cat[]; canDelete: boolean }) {
  const router = useRouter();
  const { call, busy } = useApi();
  const [slugTouched, setSlugTouched] = useState(!!product);
  const [sizeInput, setSizeInput] = useState("");
  const [f, setF] = useState<FormState>({
    name: product?.name ?? "", slug: product?.slug ?? "", description: product?.description ?? "",
    categoryId: product?.categoryId ? String(product.categoryId) : "", price: product?.price ?? 0, priceText: product ? String(product.price) : "",
    salePrice: product?.salePrice != null ? String(product.salePrice) : "", sizes: product?.sizes ?? [], colors: product?.colors ?? [],
    images: product?.images ?? [], specs: product?.specs ?? [], stock: product?.stock ?? 0, stockText: product ? String(product.stock) : "0",
    lowStockThreshold: product?.lowStockThreshold ?? 3, featured: product?.featured ?? false, limited: product?.limited ?? false, visible: product?.visible ?? true,
  });
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF(prev => ({ ...prev, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: f.name, slug: f.slug || slugify(f.name), description: f.description,
      categoryId: f.categoryId ? Number(f.categoryId) : null, price: Number(f.priceText),
      salePrice: f.salePrice.trim() ? Number(f.salePrice) : null, sizes: f.sizes,
      colors: f.colors.filter(c => c.name.trim()), specs: f.specs.filter(s => s.label.trim() && s.value.trim()),
      images: f.images, stock: Number(f.stockText), lowStockThreshold: Number(f.lowStockThreshold),
      featured: f.featured, limited: f.limited, visible: f.visible,
    };
    const res = product
      ? await call(`/api/admin/products/${product.id}`, "PATCH", payload, "Product saved, live on the store")
      : await call<{ id: number }>("/api/admin/products", "POST", payload, "Product created");
    if (res && !product) router.push(`/admin/products/${(res as { id: number }).id}`);
  };
  const remove = async () => {
    if (product && await call(`/api/admin/products/${product.id}`, "DELETE", undefined, "Product deleted")) router.push("/admin/products");
  };
  const addSize = () => {
    const parts = sizeInput.split(",").map(s => s.trim()).filter(Boolean);
    if (parts.length) set("sizes", [...new Set([...f.sizes, ...parts])]);
    setSizeInput("");
  };

  return (
    <form onSubmit={save} className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-6">
        <Card title="Details">
          <div className="grid gap-4">
            <Field label="Product name"><input required maxLength={160} value={f.name} className={input}
              onChange={e => { set("name", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} /></Field>
            <Field label="URL slug" hint={`Shown as /product/${f.slug || "..."}`}><input value={f.slug} className={input} onChange={e => { setSlugTouched(true); set("slug", slugify(e.target.value)); }} /></Field>
            <Field label="Description"><textarea rows={6} maxLength={5000} value={f.description} onChange={e => set("description", e.target.value)} className={input} /></Field>
          </div>
        </Card>

        <Card title="Images" action={<span className="text-xs text-stone">First image is the cover; the second shows on hover</span>}>
          <ImageUploader value={f.images} onChange={v => set("images", v)} />
        </Card>

        <Card title="Variants">
          <div className="grid gap-6">
            <div>
              <span className="mb-1.5 block text-xs font-medium text-stone">Sizes</span>
              <div className="flex flex-wrap items-center gap-2">
                {f.sizes.map(s => (
                  <span key={s} className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.05] px-3 py-1 text-sm">{s}
                    <button type="button" onClick={() => set("sizes", f.sizes.filter(x => x !== s))} aria-label={`Remove ${s}`}><X size={13} /></button></span>
                ))}
                <input value={sizeInput} onChange={e => setSizeInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addSize(); } }}
                  onBlur={addSize} placeholder="Add size, e.g. S, M, L" className={`${input} !w-48`} />
              </div>
              <p className="mt-1 text-xs text-stone/80">Leave empty for products without sizes (watches, perfumes).</p>
            </div>
            <div>
              <span className="mb-1.5 block text-xs font-medium text-stone">Colours</span>
              <div className="flex flex-col gap-2">
                {f.colors.map((c, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input type="color" value={c.hex} onChange={e => set("colors", f.colors.map((x, k) => k === i ? { ...x, hex: e.target.value } : x))} className="h-10 w-12 cursor-pointer rounded-lg border border-black/10" aria-label="Colour swatch" />
                    <input value={c.name} placeholder="Colour name" onChange={e => set("colors", f.colors.map((x, k) => k === i ? { ...x, name: e.target.value } : x))} className={input} />
                    <Btn type="button" tone="ghost" small onClick={() => set("colors", f.colors.filter((_, k) => k !== i))} aria-label="Remove colour"><Trash2 size={15} /></Btn>
                  </div>
                ))}
                <Btn type="button" tone="light" small className="w-fit" onClick={() => set("colors", [...f.colors, { name: "", hex: "#d4af37" }])}><Plus size={14} />Add colour</Btn>
              </div>
            </div>
            <div>
              <span className="mb-1.5 block text-xs font-medium text-stone">Specifications</span>
              <div className="flex flex-col gap-2">
                {f.specs.map((s, i) => (
                  <div key={i} className="grid grid-cols-[1fr_1.5fr_auto] gap-2">
                    <input value={s.label} placeholder="Label (e.g. Case size)" onChange={e => set("specs", f.specs.map((x, k) => k === i ? { ...x, label: e.target.value } : x))} className={input} />
                    <input value={s.value} placeholder="Value (e.g. 41 mm)" onChange={e => set("specs", f.specs.map((x, k) => k === i ? { ...x, value: e.target.value } : x))} className={input} />
                    <Btn type="button" tone="ghost" small onClick={() => set("specs", f.specs.filter((_, k) => k !== i))} aria-label="Remove"><Trash2 size={15} /></Btn>
                  </div>
                ))}
                <Btn type="button" tone="light" small className="w-fit" onClick={() => set("specs", [...f.specs, { label: "", value: "" }])}><Plus size={14} />Add specification</Btn>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="flex flex-col gap-6">
        <div className="z-10 flex gap-2 max-xl:sticky max-xl:bottom-4 max-xl:order-last rounded-2xl border border-black/[0.06] bg-white/90 p-3 backdrop-blur">
          <Btn type="submit" tone="dark" className="flex-1" disabled={busy}>{busy ? "Saving..." : product ? "Save changes" : "Create product"}</Btn>
          {product && canDelete && <ConfirmBtn tone="light" className="text-red-600" message="Delete this product permanently? Past orders keep their details." onConfirm={remove}><Trash2 size={16} /></ConfirmBtn>}
        </div>
        <Card title="Visibility">
          <div className="flex flex-col gap-4">
            <Toggle checked={f.visible} onChange={v => set("visible", v)} label={f.visible ? "Visible on the store" : "Hidden from the store"} />
            <Toggle checked={f.featured} onChange={v => set("featured", v)} label="Featured product" />
            <Toggle checked={f.limited} onChange={v => set("limited", v)} label="Limited edition" />
          </div>
        </Card>
        <Card title="Organisation">
          <Field label="Category">
            <select value={f.categoryId} onChange={e => set("categoryId", e.target.value)} className={input}>
              <option value="">No category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        </Card>
        <Card title="Pricing">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Price (Rs.)"><input required type="number" min={0} step={1} value={f.priceText} onChange={e => set("priceText", e.target.value)} className={input} /></Field>
            <Field label="Sale price (Rs.)" hint="Leave empty for no sale"><input type="number" min={0} step={1} value={f.salePrice} onChange={e => set("salePrice", e.target.value)} className={input} /></Field>
          </div>
        </Card>
        <Card title="Inventory">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Stock" hint={product ? "Changes are logged in inventory history" : undefined}><input required type="number" min={0} value={f.stockText} onChange={e => set("stockText", e.target.value)} className={input} /></Field>
            <Field label="Low stock alert at"><input type="number" min={0} value={f.lowStockThreshold} onChange={e => set("lowStockThreshold", Number(e.target.value))} className={input} /></Field>
          </div>
        </Card>
      </div>
    </form>
  );
}
