"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export default function AdminLink() {
  const [ok, setOk] = useState(false);
  useEffect(() => onAuthStateChanged(auth, async (u) => {
    if (!u?.email) return setOk(false);
    try { await getDocs(collection(db, "admins")); setOk(true); }
    catch {
      const s = await getDoc(doc(db, "admins", u.email)).catch(() => null);
      setOk(!!s?.exists());
    }
  }), []);
  return ok ? <a href="/admin" className="mx-auto mt-3 block w-fit rounded-lg bg-brand px-4 py-2 text-white">پنل مدیریت</a> : null;
}
