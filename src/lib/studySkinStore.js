import { collection, doc, onSnapshot, runTransaction, setDoc } from "firebase/firestore";
import { getFirebaseDb } from "./firebaseApp.js";
import { DEFAULT_SKIN, PAID_SKINS, SKIN_PRICE, equippedSkin, gemBalance, ownedSkins } from "./studySkin.js";

const WALLET = "studySkinWallets";
const PROFILE = "studySkinProfiles";

export function listenSkinWallet(uid, onChange, onError) {
  return onSnapshot(doc(getFirebaseDb(), WALLET, uid), snap => onChange(ownedSkins(snap.data()?.owned)), onError);
}

export function listenEquippedSkins(onChange, onError) {
  return onSnapshot(collection(getFirebaseDb(), PROFILE), snap => {
    onChange(Object.fromEntries(snap.docs.map(entry => [entry.id, equippedSkin(entry.data().skin)])));
  }, onError);
}

export async function unlockStudySkin(uid, skin) {
  if (!PAID_SKINS.includes(skin)) throw new Error("Skin không hợp lệ.");
  const db = getFirebaseDb();
  const wallet = doc(db, WALLET, uid);
  const profile = doc(db, PROFILE, uid);
  const leaderboard = doc(db, "studyLeaderboard", uid);
  // Use the authoritative lifetime total; never trust a balance sent by the UI.
  await runTransaction(db, async tx => {
    const [walletSnap, boardSnap] = await Promise.all([tx.get(wallet), tx.get(leaderboard)]);
    const owned = ownedSkins(walletSnap.data()?.owned);
    if (!owned.includes(skin)) {
      if (gemBalance(boardSnap.data()?.totalMs || 0, owned) < SKIN_PRICE) throw new Error("Bạn chưa có đủ Gem.");
      tx.set(wallet, { owned: [...owned, skin] });
    }
    tx.set(profile, { skin });
  });
}

export async function selectStudySkin(uid, skin) {
  if (skin !== DEFAULT_SKIN && !PAID_SKINS.includes(skin)) throw new Error("Skin không hợp lệ.");
  // Firestore Rules independently verify ownership.
  await setDoc(doc(getFirebaseDb(), PROFILE, uid), { skin });
}
