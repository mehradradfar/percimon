"use client";

import { img } from "@/lib/asset";
import { AnimatePresence } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Plus, Watch } from "lucide-react";
import { useCms, useRole } from "@/lib/data/store";
import { useParam } from "@/lib/hooks";
import { Button, Empty, Field, Input, PageHeader, Search, Segmented, Select, Switch, TagInput, Tabs, Textarea } from "@/components/ui";
import { Confirm, Drawer, ImagePicker } from "@/components/ui/sheet";
import { AppPreview, CatalogCard, Group, SpecEditor, Toolbar, useDraft } from "@/components/catalog";
import { canEdit } from "@/lib/access";
import { eur, slug } from "@/lib/format";
import { ACCESS_LABEL } from "@/lib/status";
import type { Access, Product, Publish } from "@/lib/data/types";

const CATEGORIES = ["Watches", "Bags", "Jewelry", "Art", "Fashion", "Cars", "Wine"];

export default function Products() {
  const { products } = useCms();
  const role = useRole();
  const editable = canEdit(role, "products");
  const [id, setId] = useParam("id");
  const [status, setStatus] = useState<"all" | Publish>("all");
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [fresh, setFresh] = useState<Product | null>(null);

  const list = useMemo(() => products
    .filter((p) => status === "all" || p.status === status)
    .filter((p) => cat === "All" || p.category === cat)
    .filter((p) => !q || `${p.name} ${p.brand}`.toLowerCase().includes(q.toLowerCase())), [products, status, cat, q]);

  const newProduct = () => setFresh({ id: "", name: "", brand: "", category: "Watches", price: 0, images: [], tags: [], specs: [{ label: "Condition", value: "" }, { label: "Year", value: "" }, { label: "Delivery", value: "" }],
    blurb: "", status: "draft", access: "all", featured: false, stock: 1, updatedAt: new Date().toISOString() });
  const [isNew, setNew] = useParam("new");
  useEffect(() => { if (isNew === "1" && editable) { newProduct(); setNew(null); } }, [isNew]); // eslint-disable-line react-hooks/exhaustive-deps
  const selected = fresh ?? products.find((p) => p.id === id) ?? null;

  return (
    <div>
      <PageHeader title="Products" subtitle={`${products.filter((p) => p.status === "published").length} live in the app · ${products.filter((p) => p.status === "draft").length} drafts`}
        actions={editable && <Button variant="primary" icon={<Plus className="size-4" />} onClick={newProduct}>New product</Button>} />
      <Toolbar tabs={<Tabs value={status} onChange={setStatus} tabs={[
        { value: "all", label: "All", count: products.length },
        { value: "published", label: "Live", count: products.filter((p) => p.status === "published").length },
        { value: "draft", label: "Drafts", count: products.filter((p) => p.status === "draft").length },
        { value: "hidden", label: "Hidden", count: products.filter((p) => p.status === "hidden").length },
      ]} />}>
        <Select label="Category" value={cat} onChange={setCat} options={[{ value: "All", label: "All categories" }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]} className="w-[170px]" />
        <Search value={q} onChange={setQ} placeholder="Search products" className="ml-auto w-[260px]" />
      </Toolbar>
      {list.length ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence>
            {list.map((p, i) => (
              <CatalogCard key={p.id} index={i} image={p.images[0] ?? img("watch-steel")} eyebrow={p.brand} title={p.name} price={p.price ? eur(p.price) : "Price on request"}
                status={p.status} access={p.access} featured={p.featured} onClick={() => setId(p.id)} />
            ))}
          </AnimatePresence>
        </div>
      ) : <Empty icon={<Watch className="size-6" />} title="No products" text="Try another filter, or add a new product." />}
      <ProductEditor product={selected} editable={editable} onClose={() => { setFresh(null); setId(null); }} onCreated={(pid) => { setFresh(null); setId(pid); }} />
    </div>
  );
}

function ProductEditor({ product, editable, onClose, onCreated }: { product: Product | null; editable: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  const s = useCms();
  const { draft, set, dirty } = useDraft(product);
  const [del, setDel] = useState(false);
  if (!draft) return <Drawer open={false} onClose={onClose} title="">{null}</Drawer>;
  const isNew = !draft.id;
  const save = () => {
    const id = draft.id || slug(`${draft.brand} ${draft.name}`) || "p" + Date.now();
    s.upsert("products", { ...draft, id, updatedAt: new Date().toISOString() }, isNew ? `${draft.name} added` : `${draft.name} saved`);
    if (isNew) onCreated(id);
  };
  return (
    <Drawer open={!!product} onClose={onClose} eyebrow={isNew ? "New product" : draft.brand} title={draft.name || "Untitled product"} width={640}
      footer={editable ? <>
        {!isNew && <Button variant="danger" onClick={() => setDel(true)}>Delete</Button>}
        <div className="flex-1" />
        <Button onClick={onClose}>{dirty || isNew ? "Discard" : "Close"}</Button>
        <Button variant="primary" disabled={(!dirty && !isNew) || !draft.name.trim()} onClick={save}>{isNew ? "Add product" : "Save"}</Button>
      </> : <span className="text-[13px] text-ink-2">View only for your role</span>}>
      <fieldset disabled={!editable} className="min-w-0">
        <div className="grid items-start gap-3 md:grid-cols-[minmax(0,1fr)_250px]">
          <div className="space-y-3">
            <Group title="Photos"><ImagePicker value={draft.images} onChange={(images) => set({ images })} /></Group>
            <Group title="Details">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Name" className="col-span-2"><Input value={draft.name} onChange={(e) => set({ name: e.target.value })} placeholder="Nautilus 5711/1A" /></Field>
                <Field label="Brand"><Input value={draft.brand} onChange={(e) => set({ brand: e.target.value })} placeholder="Patek Philippe" /></Field>
                <Field label="Category"><Select value={draft.category} onChange={(category) => set({ category })} options={CATEGORIES} /></Field>
                <Field label="Price (€)" hint={draft.price ? undefined : "Shows as “Price on request”"}><Input inputMode="decimal" value={draft.price || ""} onChange={(e) => set({ price: Number(e.target.value.replace(/[^\d]/g, "")) || 0 })} placeholder="On request" /></Field>
                <Field label="In stock"><Input type="number" min={0} value={draft.stock} onChange={(e) => set({ stock: Number(e.target.value) })} /></Field>
                <Field label="Description" className="col-span-2"><Textarea value={draft.blurb} onChange={(e) => set({ blurb: e.target.value })} placeholder="One or two sentences members read on the product page" /></Field>
                <Field label="Tags" className="col-span-2"><TagInput value={draft.tags} onChange={(tags) => set({ tags })} placeholder="Unworn, 2021…" /></Field>
              </div>
            </Group>
            <Group title="Specifications"><SpecEditor value={draft.specs} onChange={(specs) => set({ specs })} /></Group>
            <Group title="In the app">
              <div className="space-y-4">
                <Field label="Status"><Segmented value={draft.status} onChange={(status) => set({ status })} options={[{ value: "published", label: "Live" }, { value: "draft", label: "Draft" }, { value: "hidden", label: "Hidden" }]} /></Field>
                <Field label="Who can see it" hint="Higher plans see everything below them."><Select value={draft.access} onChange={(access: Access) => set({ access })} options={(Object.keys(ACCESS_LABEL) as Access[]).map((k) => ({ value: k, label: ACCESS_LABEL[k] }))} /></Field>
                <div className="flex items-center justify-between gap-4">
                  <div><div className="text-[14px] font-medium">Feature in The collection</div><div className="text-[12px] text-ink-2">Shown on Discover, in the order set in Home content</div></div>
                  <Switch label="Featured" checked={draft.featured} onChange={(featured) => set({ featured })} />
                </div>
              </div>
            </Group>
          </div>
          <div className="card p-4 md:sticky md:top-0">
            <div className="mb-3 text-[13px] font-semibold">In the app</div>
            <AppPreview image={draft.images[0] ?? img("watch-steel")} eyebrow={draft.brand} title={draft.name} price={draft.price ? eur(draft.price) : "Price on request"}
              locked={draft.access === "all" ? undefined : draft.access === "black" ? "Black" : "Platinum"} />
          </div>
        </div>
      </fieldset>
      <Confirm open={del} onClose={() => setDel(false)} onConfirm={() => { s.remove("products", draft.id, `${draft.name} deleted`); onClose(); }} title={`Delete ${draft.name}?`} text="It disappears from the app straight away. Requests that mention it keep their history." />
    </Drawer>
  );
}
