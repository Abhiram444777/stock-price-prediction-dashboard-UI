import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  getDocs,
} from "firebase/firestore";
import { db } from "./firebase";

const USER_DOC_ID = "default_user"; // single-user mode

// ─── Watchlist ───────────────────────────────────────────

export async function getWatchlist(): Promise<string[]> {
  const ref = doc(db, "users", USER_DOC_ID);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data().watchlist ?? [] : [];
}

export async function addToWatchlist(ticker: string) {
  const ref = doc(db, "users", USER_DOC_ID);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await updateDoc(ref, { watchlist: arrayUnion(ticker) });
  } else {
    await setDoc(ref, { watchlist: [ticker], recentSearches: [] });
  }
}

export async function removeFromWatchlist(ticker: string) {
  const ref = doc(db, "users", USER_DOC_ID);
  await updateDoc(ref, { watchlist: arrayRemove(ticker) });
}

// ─── Recent Searches ────────────────────────────────────

export async function getRecentSearches(): Promise<string[]> {
  const ref = doc(db, "users", USER_DOC_ID);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data().recentSearches ?? [] : [];
}

export async function addRecentSearch(ticker: string) {
  const ref = doc(db, "users", USER_DOC_ID);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const current: string[] = snap.data().recentSearches ?? [];
    const updated = [ticker, ...current.filter((t: string) => t !== ticker)].slice(0, 5);
    await updateDoc(ref, { recentSearches: updated });
  } else {
    await setDoc(ref, { watchlist: [], recentSearches: [ticker] });
  }
}

// ─── Prediction History ─────────────────────────────────

export interface SavedPrediction {
  ticker: string;
  currentPrice: number;
  predictedPrices: number[];
  dates: string[];
  rmse: number;
  mae: number;
  confidence: number;
  timestamp: any;
}

export async function savePrediction(prediction: Omit<SavedPrediction, "timestamp">) {
  const colRef = collection(db, "predictions");
  await addDoc(colRef, { ...prediction, timestamp: serverTimestamp() });
}

export async function getRecentPredictions(maxCount = 10): Promise<SavedPrediction[]> {
  const colRef = collection(db, "predictions");
  const q = query(colRef, orderBy("timestamp", "desc"), limit(maxCount));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ ...d.data() } as SavedPrediction));
}
