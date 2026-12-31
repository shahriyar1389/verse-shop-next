"use client";
import AdminLink from "./AdminLink";
import { useEffect, useState } from "react";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db, Product, CATEGORIES, toman } from "@/lib/firebase";

export default function Home() {
  const [list, setList] = useState<Product[] | null>(null);
  const [cat, setCat] = useState("");
  const [open, setOpen] = useState<Product | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    getDocs(query(collection(db, "products"), where("published", "==", true)))
      .then((s) => setList(s.docs.map((d) => ({ ...(d.data() as Product), id: d.id }))))
      .catch(() => setError(true));
  }, []);

  const show = async (p: Product) => {
    setOpen(p); setImages([p.thumb].filter(Boolean));
    const docs = await Promise.all(p.imageIds.map((i) => getDoc(doc(db, "productImages", i))));
    if (docs.length) setImages(docs.map((d) => d.data()?.data).filter(Boolean));
  };
  const shown = list?.filter((p) => !cat || p.category === cat);

  return (
    <div className="mx-auto max-w-6xl px-4">
      <header dir="ltr" className="py-5 text-xl font-bold tracking-widest">VERSE <span className="text-accent">SHOP</span></header>
      <section className="rounded-2xl border border-white/10 bg-surface px-6 py-12 text-center">
        <h1 className="text-3xl font-extrabold leading-relaxed">دنیای بعدی، در دستان تو</h1>
      </section>
      <nav className="flex gap-2 overflow-x-auto py-6 text-sm">
        {["", ...CATEGORIES].map((c) => <button key={c} onClick={() => setCat(c)} className={`shrink-0 rounded-full px-4 py-2 ${cat === c ? "bg-brand" : "bg-surface"}`}>{c || "همه"}</button>)}
      </nav>
      {error ? <p>محصولات بارگذاری نشدن. اتصال اینترنت رو بررسی کن.</p> : !shown ? <p>در حال بارگذاری...</p> : !shown.length ? <p className="text-muted">هنوز محصولی اینجا نیست.</p> : (
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">{shown.map((p) => (
          <li key={p.id}>
            <button onClick={() => show(p)} className="h-full w-full rounded-2xl border border-white/10 bg-surface p-3 text-right">
              <div className="aspect-square rounded-xl bg-bg">{p.thumb && <img src={p.thumb} alt={p.name} className="h-full w-full object-contain" />}</div>
              <h2 className="mt-3 text-sm font-bold">{p.name}</h2>
              {p.oldPrice > p.price && <p className="text-xs text-muted line-through">{toman(p.oldPrice)}</p>}
              <p className="text-sm text-accent">{toman(p.price)}</p>
              {p.stock === 0 && <p className="text-xs text-red-400">ناموجود</p>}
            </button>
          </li>
        ))}</ul>
      )}
      {open && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 overflow-y-auto bg-bg p-4">
          <button className="rounded-lg bg-surface px-4 py-2" onClick={() => setOpen(null)}>بستن</button>
          <div className="mx-auto max-w-lg space-y-3 py-4">
            {images.map((src, i) => <img key={i} src={src} alt={open.name} className="w-full rounded-xl" />)}
            <h2 className="text-xl font-bold">{open.name}</h2>
            <p className="text-accent">{toman(open.price)}</p>
            <p className="whitespace-pre-line text-muted">{open.desc}</p>
          </div>
        </div>
      )}
      <footer className="py-6 text-center text-xs text-muted">فروشگاه نمایشی VERSE SHOP<AdminLink /></footer>
    </div>
  );
}
