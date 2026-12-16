import { addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, serverTimestamp, setDoc, updateDoc, writeBatch } from "firebase/firestore";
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

// ---- Comments and reactions under each announcement ----
// posts/{postId}/comments/{auto id}: { body, createdBy, createdByName, createdAt }
// posts/{postId}/reactions/{uid}:    { reaction, name, updatedAt }  (one per person)

// Must equal the sign-in token's name; Firestore Rules check it so nobody can post as someone else.
function memberName(user) {
  return String(user?.displayName || "Thành viên").slice(0, 200);
}

function snapshotItems(snapshot) {
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data({ serverTimestamps: "estimate" }) }));
}

export function listenToPostThread(postId, part, onChange, onError) {
  return onSnapshot(collection(database(), CORE_COLLECTIONS.posts, postId, part), (snapshot) => onChange(snapshotItems(snapshot)), onError);
}

export async function addComment(postId, user, body) {
  await addDoc(collection(database(), CORE_COLLECTIONS.posts, postId, "comments"), {
    body,
    createdBy: user.uid,
    createdByName: memberName(user),
    createdAt: serverTimestamp(),
  });
}

export async function deleteComment(postId, commentId) {
  await deleteDoc(doc(database(), CORE_COLLECTIONS.posts, postId, "comments", commentId));
}

/** Sets this person's reaction, or removes it when reaction is null. */
export async function setReaction(postId, user, reaction) {
  const ref = doc(database(), CORE_COLLECTIONS.posts, postId, "reactions", user.uid);
  if (!reaction) await deleteDoc(ref);
  else await setDoc(ref, { reaction, name: memberName(user), updatedAt: serverTimestamp() });
}

/** Deletes a post with its comments and reactions (Firestore keeps sub-collections otherwise). */
export async function deletePostWithThread(postId) {
  const db = database();
  for (const part of ["comments", "reactions"]) {
    const snapshot = await getDocs(collection(db, CORE_COLLECTIONS.posts, postId, part));
    for (let start = 0; start < snapshot.docs.length; start += 450) {
      const batch = writeBatch(db);
      for (const entry of snapshot.docs.slice(start, start + 450)) batch.delete(entry.ref);
      await batch.commit();
    }
  }
  await deleteDoc(doc(db, CORE_COLLECTIONS.posts, postId));
}
