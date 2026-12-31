set -e
mkdir -p src/lib src/app/admin
npm install firebase
cat > src/lib/firebase.ts <<'EOF'
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
const app = getApps().length ? getApp() : initializeApp({
  apiKey: "AIzaSyCdevocpHmuWjUJEZ79AIHEOHAa7PEt96Y",
  authDomain: "verse-shop.firebaseapp.com",
  projectId: "verse-shop",
  appId: "1:197766642571:web:4ad7f021bb293694910d8e",
});
export const auth = getAuth(app);
export const db = getFirestore(app);
export type Product = { id: string; name: string; desc: string; price: number; oldPrice: number; category: string; stock: number; published: boolean; thumb: string; imageIds: string[] };
export const CATEGORIES = ["اسمارت‌فون‌ها", "هدفون‌ها", "ساعت‌های هوشمند", "تجهیزات گیمینگ", "لپ‌تاپ و کامپیوتر", "لوازم جانبی"];
export const toman = (n: number) => n.toLocaleString("fa-IR") + " تومان";
EOF
cat > src/app/admin/page.tsx <<'EOF'
"use client";
import { useEffect, useState } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, writeBatch } from "firebase/firestore";
import { auth, db, Product, CATEGORIES, toman } from "@/lib/firebase";

const blank = { id: "", name: "", desc: "", price: 0, oldPrice: 0, category: CATEGORIES[0], stock: 1, published: true, thumb: "", imageIds: [] as string[] };
const input = "w-full rounded-lg border border-white/10 bg-bg p-3";
const btn = "rounded-lg bg-brand px-5 py-3 font-bold text-white disabled:opacity-50";
const digits = (s: string) => Number(s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/\D/g, ""));

async function shrink(file: File, max: number, limit: number) {
  const img = await createImageBitmap(file);
  let size = max, out = "";
  do {
    const k = Math.min(1, size / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    out = c.toDataURL("image/webp", 0.8);
    size *= 0.8;
  } while (out.length > limit);
  return out;
}

export default function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<"loading" | "none" | "admin" | "owner">("loading");
  const [list, setList] = useState<Product[]>([]);
  const [admins, setAdmins] = useState<string[]>([]);
  const [form, setForm] = useState<Product>(blank);
  const [files, setFiles] = useState<File[]>([]);
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => setList((await getDocs(collection(db, "products"))).docs.map((d) => ({ ...(d.data() as Product), id: d.id })));
  const loadAdmins = async () => setAdmins((await getDocs(collection(db, "admins"))).docs.map((d) => d.id));

  useEffect(() => onAuthStateChanged(auth, async (u) => {
    setUser(u);
    if (!u) return setRole("none");
    setRole("loading");
    try { await loadAdmins(); setRole("owner"); }
    catch {
      const s = await getDoc(doc(db, "admins", u.email!)).catch(() => null);
      if (!s?.exists()) return setRole("none");
      setRole("admin");
    }
    await load();
  }), []);

  const run = async (task: () => Promise<unknown>, ok: string) => {
    setBusy(true); setMsg("در حال انجام...");
    try { await task(); setMsg(ok); } catch (e) { setMsg("خطا: " + (e as Error).message); }
    setBusy(false);
  };

  const save = () => run(async () => {
    if (!form.name.trim() || !form.price) throw new Error("اسم و قیمت لازمه");
    if (files.length > 5) throw new Error("حداکثر ۵ عکس");
    if (files.some((f) => !["image/jpeg", "image/png", "image/webp"].includes(f.type))) throw new Error("فقط JPG، PNG یا WebP");
    const ref = form.id ? doc(db, "products", form.id) : doc(collection(db, "products"));
    const batch = writeBatch(db);
    let { thumb, imageIds } = form;
    if (files.length) {
      imageIds.forEach((i) => batch.delete(doc(db, "productImages", i)));
      imageIds = [];
      thumb = await shrink(files[0], 500, 120000);
      for (const f of files) {
        const r = doc(collection(db, "productImages"));
        batch.set(r, { productId: ref.id, data: await shrink(f, 1200, 450000) });
        imageIds.push(r.id);
      }
    }
    const { id: _id, ...data } = form;
    batch.set(ref, { ...data, thumb, imageIds, updatedAt: Date.now() });
    await batch.commit();
    setForm(blank); setFiles([]);
    await load();
  }, "ذخیره شد ✅");

  const remove = (p: Product) => confirm(`«${p.name}» حذف بشه؟`) && run(async () => {
    const batch = writeBatch(db);
    p.imageIds.forEach((i) => batch.delete(doc(db, "productImages", i)));
    batch.delete(doc(db, "products", p.id));
    await batch.commit(); await load();
  }, "حذف شد");

  if (role === "loading") return <p className="p-10 text-center">در حال بررسی...</p>;
  if (role === "none") return (
    <main className="mx-auto max-w-sm space-y-4 p-10 text-center">
      <h1 className="text-2xl font-bold">ورود مدیر</h1>
      {user ? <><p dir="ltr">{user.email}</p><p>این حساب دسترسی نداره.</p><button className={btn} onClick={() => signOut(auth)}>خروج</button></>
        : <button className={btn} onClick={() => run(() => signInWithPopup(auth, new GoogleAuthProvider()), "")}>ورود با گوگل</button>}
      <p className="text-sm text-muted">{msg}</p>
    </main>
  );

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-4">
      <header className="flex justify-between"><h1 className="text-xl font-bold">پنل ادمین</h1><button onClick={() => signOut(auth)}>خروج</button></header>
      <p className="text-sm text-muted">کل: {list.length} | منتشرشده: {list.filter((p) => p.published).length} | کم‌موجودی: {list.filter((p) => p.stock < 3).length}</p>

      <section className="space-y-3 rounded-2xl bg-surface p-4">
        <h2 className="font-bold">{form.id ? "ویرایش محصول" : "محصول جدید"}</h2>
        <label className="block text-sm">عکس‌ها (تا ۵ تا؛ عکس جدید جای قبلی‌ها رو می‌گیره)
          <input key={files.length ? "f" : "e"} className={input} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
        </label>
        <p className="text-sm text-accent">{files.length ? `${files.length} عکس انتخاب شد` : ""}</p>
        {form.thumb && !files.length && <img src={form.thumb} alt="" className="h-24 rounded-lg" />}
        <input className={input} placeholder="اسم محصول" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <textarea className={input} rows={4} placeholder="توضیحات" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} />
        {([["price", "قیمت (تومان)"], ["oldPrice", "قیمت قبل از تخفیف (اختیاری)"], ["stock", "موجودی"]] as const).map(([k, label]) => (
          <label key={k} className="block text-sm">{label}
            <input className={input} inputMode="numeric" value={form[k] || ""} onChange={(e) => setForm({ ...form, [k]: digits(e.target.value) })} />
          </label>
        ))}
        <select className={input} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <label className="flex gap-2"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />منتشر بشه</label>
        <button className={btn} disabled={busy} onClick={save}>ذخیره</button>
        {form.id && <button className="mx-3" onClick={() => { setForm(blank); setFiles([]); }}>انصراف</button>}
        <p className="text-sm">{msg}</p>
      </section>

      <ul className="space-y-2">{list.map((p) => (
        <li key={p.id} className="flex items-center gap-3 rounded-xl bg-surface p-3">
          {p.thumb && <img src={p.thumb} alt="" className="h-14 w-14 object-contain" />}
          <div className="flex-1 text-sm"><b>{p.name}</b><br />{toman(p.price)}{!p.published && " (پیش‌نویس)"}</div>
          <button className="p-2" onClick={() => { setForm(p); setFiles([]); scrollTo(0, 0); }}>ویرایش</button>
          <button className="p-2 text-red-400" onClick={() => remove(p)}>حذف</button>
        </li>
      ))}</ul>

      {role === "owner" && (
        <section className="space-y-3 rounded-2xl bg-surface p-4">
          <h2 className="font-bold">مدیرها</h2>
          <input className={input} dir="ltr" type="email" placeholder="name@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className={btn} disabled={busy || !email.includes("@")} onClick={() => run(async () => { await setDoc(doc(db, "admins", email.trim().toLowerCase()), { at: Date.now() }); setEmail(""); await loadAdmins(); }, "اضافه شد")}>افزودن مدیر</button>
          {admins.map((a) => <p key={a} className="flex justify-between" dir="ltr">{a}<button className="text-red-400" onClick={() => confirm(a + " حذف بشه؟") && run(async () => { await deleteDoc(doc(db, "admins", a)); await loadAdmins(); }, "حذف شد")}>حذف</button></p>)}
        </section>
      )}
    </main>
  );
}
EOF
cat > src/app/page.tsx <<'EOF'
"use client";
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
      <footer className="py-6 text-center text-xs text-muted">فروشگاه نمایشی VERSE SHOP</footer>
    </div>
  );
}
EOF
cat > src/app/globals.css <<'EOF'
@import "tailwindcss";
@theme inline {
  --color-bg: #09090d;
  --color-surface: #14131b;
  --color-brand: #7c3aed;
  --color-accent: #d6b56d;
  --color-fg: #f5f3fa;
  --color-muted: #a09bae;
  --font-sans: var(--font-fa), var(--font-en), sans-serif;
}
body { background: #09090d; color: #f5f3fa; }
html { scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
EOF
cat > src/app/layout.tsx <<'EOF'
import type { Metadata } from "next";
import { Inter, Vazirmatn } from "next/font/google";
import "./globals.css";

const fa = Vazirmatn({ variable: "--font-fa", subsets: ["arabic"] });
const en = Inter({ variable: "--font-en", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "VERSE SHOP | فروشگاه تکنولوژی",
  description: "گوشی، هدفون، ساعت هوشمند و تجهیزات گیمینگ (فروشگاه نمایشی)",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={`${fa.variable} ${en.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
EOF
git add src package.json package-lock.json && git commit -m "Admin panel" && git push
