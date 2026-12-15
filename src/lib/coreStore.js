import { addDoc, collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { getFirebaseDb } from "./firebaseApp.js";
import { normalizeEmail } from "./core.js";

export const CORE_COLLECTIONS = {
  members: "coreMembers",
  posts: "posts",
  events: "clubEvents",
  files: "coreFiles",
};

function database() {
  const db = getFirebaseDb();
  if (!db) throw new Error("Chưa cấu hình Firebase.");
  return db;
}

function signerName(user) {
  return String(user?.displayName || "Core").slice(0, 200);
}

export function listenToCollection(name, onChange, onError) {
  return onSnapshot(
    collection(database(), name),
    (snapshot) => onChange(snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data({ serverTimestamps: "estimate" }) }))),
    onError,
  );
}

export function listenToCoreRole(email, onChange, onError) {
  return onSnapshot(doc(database(), CORE_COLLECTIONS.members, normalizeEmail(email)), (snapshot) => onChange(snapshot.exists()), onError);
}

export async function createRecord(name, user, data) {
  const by = signerName(user);
  await addDoc(collection(database(), name), {
    ...data,
    createdBy: user.uid,
    createdByName: by,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: by,
  });
}

export async function updateRecord(name, id, user, data) {
  await updateDoc(doc(database(), name, id), { ...data, updatedAt: serverTimestamp(), updatedBy: signerName(user) });
}

export async function deleteRecord(name, id) {
  await deleteDoc(doc(database(), name, id));
}

export async function addCoreMember(user, { email, name }) {
  await setDoc(doc(database(), CORE_COLLECTIONS.members, email), {
    name,
    addedBy: normalizeEmail(user.email),
    addedAt: serverTimestamp(),
  });
}

export async function removeCoreMember(email) {
  await deleteDoc(doc(database(), CORE_COLLECTIONS.members, normalizeEmail(email)));
}
