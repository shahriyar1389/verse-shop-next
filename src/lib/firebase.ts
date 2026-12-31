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
