"use client";
import { useEffect, useState } from "react";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db, Product, CATEGORIES, toman } from "@/lib/firebase";
import AdminLink from "./AdminLink";
import Fx from "./Fx";

const CAT_IMG = ["phone", "head", "watch", "game", "laptop", "acc"];
const frame = "glow rounded-2xl border border-purple-400/25 bg-[#12081f]/70";

export default function Home() {
  const [list, setList] = useState<Product[] | null>(null);
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Product | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [cart, setCart] = useState<string[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    getDocs(query(collection(db, "products"), where("published", "==", true)))
      .then((s) => setList(s.docs.map((d) => ({ ...(d.data() as Product), id: d.id }))))
      .catch(() => setError(true));
    try { setCart(JSON.parse(localStorage.getItem("cart") ?? "[]")); } catch {}
  }, []);

  const saveCart = (next: string[]) => {
    setCart(next);
    try { localStorage.setItem("cart", JSON.stringify(next)); } catch {}
  };
  const show = async (p: Product) => {
    setOpen(p); setImages([p.thumb].filter(Boolean));
    const docs = await Promise.all(p.imageIds.map((i) => getDoc(doc(db, "productImages", i))));
    if (docs.length) setImages(docs.map((d) => d.data()?.data).filter(Boolean));
  };
  const shown = list?.filter((p) => (!cat || p.category === cat) && p.name.toLowerCase().includes(q.toLowerCase()));
  const inCart = cart.map((id) => list?.find((p) => p.id === id)).filter((p): p is Product => !!p);
  const title = (t: string) => <h2 className="mb-4 border-s-4 border-purple-500 ps-3 text-lg font-bold">{t}</h2>;

  return (
    <div className="mx-auto max-w-6xl px-3">
      <Fx />
      <header className="flex flex-wrap items-center gap-3 py-4">
        <span dir="ltr" className="text-xl font-extrabold"><b className="text-3xl text-purple-500">V</b> VERSE SHOP</span>
        <button onClick={() => setShowCart(true)} className="ms-auto rounded-full border border-purple-400/30 px-3 py-2 sm:order-last">🛒 {inCart.length.toLocaleString("fa-IR")}</button>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجو در فروشگاه..." aria-label="جستجو" className="w-full rounded-full border border-purple-400/30 bg-black/40 px-4 py-2 text-sm sm:ms-auto sm:w-72" />
      </header>

      <section className={`${frame} overflow-hidden sm:flex sm:flex-row-reverse sm:items-center`}>
        <div className="relative grid place-items-center px-6 py-8 sm:w-3/5">
          <div aria-hidden className="absolute h-64 w-64 rounded-full bg-[radial-gradient(closest-side,#8b5cf6aa,transparent)] sm:h-80 sm:w-80" />
          <div aria-hidden className="absolute h-24 w-[92%] -rotate-12 rounded-[50%] border border-purple-400/70" />
          <img src="/ref/iphone.webp" alt="iPhone 17 Pro" className="float relative w-4/5 max-w-sm drop-shadow-[0_0_25px_rgba(139,92,246,0.55)]" />
        </div>
        <div className="flex-1 p-5 text-center sm:text-right">
          <span className="rounded-full border border-accent/60 px-3 py-1 text-xs">⭐ جدیدترین پرچمدار اپل</span>
          <h1 dir="ltr" className="mt-3 text-5xl font-extrabold sm:text-right">iPhone <span className="text-purple-500">17 Pro</span></h1>
          <p className="mt-2 font-bold">بیش از همیشه، فراتر از انتظار</p>
          <p className="mt-3 text-xs text-muted">💠 عملکرد بی‌نظیر · 💎 طراحی خیره‌کننده · ⚡ قدرت بیشتر</p>
          <a href="#products" className="mt-5 inline-block rounded-full bg-brand px-6 py-2.5 text-sm font-bold">مشاهده محصول ←</a>
        </div>
      </section>

      <section className="py-8">
        {title("دسته‌بندی محصولات")}
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {CATEGORIES.map((c, i) => (
            <button key={c} aria-pressed={cat === c} onClick={() => setCat(cat === c ? "" : c)} className={`${frame} p-2 text-xs ${cat === c ? "!bg-brand/50" : ""}`}>
              <img src={`/ref/${CAT_IMG[i]}.webp`} alt="" className="mb-2 w-full rounded-xl mix-blend-lighten" />{c}
            </button>
          )).reverse()}
        </div>
      </section>

      <section id="products">
        {title("محصولات منتخب")}
        {error ? <p>محصولات بارگذاری نشدن. اتصال اینترنت رو بررسی کن.</p> : !shown ? <p>در حال بارگذاری...</p> : !shown.length ? <p className="text-muted">محصولی پیدا نشد.</p> : (
          <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">{shown.map((p) => (
            <li key={p.id} className={`${frame} relative flex flex-col p-3 text-center`}>
              {p.oldPrice > p.price && <span className="absolute left-2 top-2 rounded-full bg-accent/30 px-2 text-xs text-accent">{Math.round((1 - p.price / p.oldPrice) * 100).toLocaleString("fa-IR")}٪-</span>}
              <button onClick={() => show(p)} className="flex-1">
                <div className="aspect-square">{p.thumb && <img src={p.thumb} alt={p.name} className="h-full w-full object-contain" />}</div>
                <h3 className="mt-2 text-sm font-bold">{p.name}</h3>
                {p.oldPrice > p.price && <p className="text-xs text-muted line-through">{toman(p.oldPrice)}</p>}
                <p className="text-sm font-bold text-purple-400">{toman(p.price)}</p>
              </button>
              <button disabled={p.stock === 0 || cart.includes(p.id)} onClick={() => saveCart([...cart, p.id])} className="mt-2 rounded-full border border-purple-500 py-2 text-xs disabled:opacity-50">
                {p.stock === 0 ? "ناموجود" : cart.includes(p.id) ? "در سبد ✓" : "افزودن به سبد خرید"}
              </button>
            </li>
          ))}</ul>
        )}
      </section>

      <section className={`${frame} mt-8 flex items-center gap-3 overflow-hidden`}>
        <div className="flex-1 p-4">
          <p className="text-xl font-extrabold">تا <span className="text-accent">۲۰٪</span> تخفیف ویژه</p>
          <p className="text-xs text-muted">روی انواع تجهیزات گیمینگ</p>
          <a href="#products" onClick={() => setCat(CATEGORIES[3])} className="mt-3 inline-block rounded-full border border-accent px-4 py-2 text-xs text-accent">همین حالا خرید کنید ←</a>
        </div>
        <img src="/ref/banner.webp" alt="" className="w-2/5 mix-blend-lighten" />
      </section>

      <ul className={`${frame} mt-4 grid grid-cols-2 gap-4 p-4 text-center text-xs sm:grid-cols-4`}>
        {["🛡️ ضمانت اصالت کالا", "🚚 ارسال سریع به سراسر کشور", "🎧 پشتیبانی ۲۴ ساعته", "✅ خرید امن و مطمئن"].map((b) => <li key={b}>{b}</li>)}
      </ul>

      <footer className="mt-6 border-t border-purple-400/20 py-6 text-center text-xs text-muted">
        <p dir="ltr" className="text-base font-bold text-fg">VERSE SHOP</p>
        <p>Technology. Refined. · فروشگاه نمایشی</p>
        <AdminLink />
      </footer>

      {(open || showCart) && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 overflow-y-auto bg-bg p-4">
          <button className="rounded-lg bg-surface px-4 py-2" onClick={() => { setOpen(null); setShowCart(false); }}>بستن</button>
          <div className="mx-auto max-w-lg space-y-3 py-4">
            {open ? <>
              {images.map((src, i) => <img key={i} src={src} alt={open.name} className="w-full rounded-xl" />)}
              <h2 className="text-xl font-bold">{open.name}</h2>
              <p className="text-accent">{toman(open.price)}</p>
              <p className="whitespace-pre-line text-muted">{open.desc}</p>
            </> : <>
              <h2 className="text-xl font-bold">سبد خرید</h2>
              {inCart.map((p) => <p key={p.id} className="flex justify-between gap-2">{p.name} · {toman(p.price)}<button className="text-red-400" onClick={() => saveCart(cart.filter((i) => i !== p.id))}>حذف</button></p>)}
              <p className="font-bold">{inCart.length ? "جمع: " + toman(inCart.reduce((s, p) => s + p.price, 0)) : "سبد خالیه."}</p>
              <p className="text-xs text-muted">فروشگاه نمایشیه و پرداخت نداره.</p>
            </>}
          </div>
        </div>
      )}
    </div>
  );
}
