import { useEffect, useRef, useState } from "react";
import { listenEquippedSkins, listenSkinWallet, selectStudySkin, unlockStudySkin } from "../lib/studySkinStore.js";

export function useStudySkins(uid) {
  const [wallet, setWallet] = useState(null);
  const [profiles, setProfiles] = useState({});
  const [walletError, setWalletError] = useState("");
  const [profilesError, setProfilesError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const active = useRef(false);
  const identity = useRef(uid);
  identity.current = uid;

  useEffect(() => {
    setWallet(null); setProfiles({}); setWalletError(""); setProfilesError(""); setActionError(""); setBusy(false);
    active.current = false;
    if (!uid) return;
    const explain = error => error?.code === "permission-denied" ? "Cửa hàng chưa được cấp quyền Firestore. Vui lòng liên hệ quản trị viên." : (error?.message || "Không thể tải cửa hàng.");
    const stopWallet = listenSkinWallet(uid, setWallet, error => setWalletError(explain(error)));
    const stopProfiles = listenEquippedSkins(setProfiles, error => setProfilesError(explain(error)));
    return () => { stopWallet(); stopProfiles(); };
  }, [uid]);

  async function act(skin, buy) {
    if (!uid || active.current || wallet === null || walletError || profilesError) return;
    active.current = true; setBusy(true); setActionError("");
    try {
      await (buy ? unlockStudySkin(uid, skin) : selectStudySkin(uid, skin));
    } catch (error) {
      if (identity.current === uid) setActionError(error?.message || "Không thể cập nhật skin.");
    } finally {
      if (identity.current === uid) { active.current = false; setBusy(false); }
    }
  }

  return { owned: wallet || [], profiles, loading: wallet === null && !walletError, error: walletError || profilesError || actionError, ready: wallet !== null && !walletError && !profilesError, busy, equip: id => act(id, false), buy: id => act(id, true) };
}
