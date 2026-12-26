import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Gem, Lock, X } from "lucide-react";
import { Avatar } from "./ui.jsx";
import { DEFAULT_SKIN, SKIN_OPTIONS, SKIN_PRICE, earnedGems, gemBalance, skinPosition } from "../lib/studySkin.js";

function SkinArt({ skin, level, user, className = "" }) {
  if (skin === DEFAULT_SKIN) return <div className={`grid aspect-square place-items-center ${className}`}><Avatar user={user} size="h-14 w-14" /></div>;
  return (
    <div role="img" aria-label={`${SKIN_OPTIONS.find(option => option.id === skin)?.label}, cấp ${level}`} className={`aspect-square bg-no-repeat ${className}`}
      style={{ backgroundImage: `url(/skins/${skin}.webp)`, backgroundSize: "400% 300%", backgroundPosition: skinPosition(level) }} />
  );
}

export function StudySkinShop({ shop, user, totalMs, onClose }) {
  const [selected, setSelected] = useState(DEFAULT_SKIN);
  const [filter, setFilter] = useState("all");
  const dialog = useRef(null);
  const titleId = useId();
  const owned = id => id === DEFAULT_SKIN || shop.owned.includes(id);
  const worn = shop.profiles[user.uid] || DEFAULT_SKIN;
  const balance = gemBalance(totalMs, shop.owned);
  const option = SKIN_OPTIONS.find(o => o.id === selected);
  const list = filter === "owned" ? SKIN_OPTIONS.filter(o => owned(o.id)) : SKIN_OPTIONS;
  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node.open) node.showModal();
    return () => { if (node.open) node.close(); };
  }, []);
  useEffect(() => {
    if (filter === "owned" && !owned(selected)) setSelected(DEFAULT_SKIN);
  }, [filter, selected, shop.owned]);

  return (
    <dialog ref={dialog} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); onClose(); }} onKeyDown={event => event.stopPropagation()}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-2xl border border-surface-line bg-surface-card p-4 text-slate-900 shadow-pop backdrop:bg-slate-950/75 backdrop:backdrop-blur-sm dark:text-slate-100 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 id={titleId} className="text-xl font-semibold">Cửa hàng skin</h2><p className="text-xs text-slate-500 dark:text-slate-400">1 giờ học tích lũy = 1 Gem</p></div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-surface-line bg-surface-page px-3 py-2 font-semibold tabular-nums"><Gem className="h-4 w-4 text-cyan-500" />{shop.ready ? balance : "—"} Gem</span>
          <button type="button" className="btn h-10 w-10 px-0" aria-label="Đóng cửa hàng" onClick={onClose}><X className="h-5 w-5" /></button>
        </div>
      </header>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Đã tích lũy {earnedGems(totalMs)} Gem từ tổng giờ học · Đã dùng {shop.ready ? shop.owned.length * SKIN_PRICE : "—"} Gem</p>
      {shop.error && <p role="alert" className="mt-3 rounded-lg bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-300">{shop.error}</p>}
      {shop.loading && <p className="mt-3 text-xs text-slate-500">Đang tải bộ sưu tập…</p>}
      <div className="mt-4 flex gap-2">
        {[["all","Tất cả"],["owned","Đã sở hữu"]].map(([id,label]) => <button key={id} type="button" aria-pressed={filter === id} className={filter === id ? "btn-primary h-8 text-xs" : "btn h-8 text-xs"} onClick={() => setFilter(id)}>{label}</button>)}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {list.map(({id,label}) => (
          <button key={id} type="button" aria-pressed={selected === id} onClick={() => setSelected(id)}
            className={`min-w-0 rounded-xl border bg-surface-page p-2 text-center transition-colors ${selected === id ? "border-accent-500 ring-1 ring-accent-500" : "border-surface-line"}`}>
            <SkinArt skin={id} user={user} level={12} className="mx-auto w-full max-w-[7rem]" />
            <span className="block text-xs font-semibold">{label}</span>
            <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">{worn === id ? "Đang dùng" : owned(id) ? "Đã sở hữu" : <><Lock className="h-3 w-3" />{SKIN_PRICE} Gem</>}</span>
          </button>
        ))}
      </div>
      <section className="mt-5 rounded-xl border border-surface-line bg-surface-page p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="font-semibold">{option.label}</h3><p className="text-xs text-slate-500 dark:text-slate-400">{selected === DEFAULT_SKIN ? "Avatar miễn phí" : "12 cấp tiến hóa theo giờ học trong ngày"}</p></div>
          <button type="button" className="btn-primary h-10" disabled={!shop.ready || shop.busy || worn === selected || (!owned(selected) && balance < SKIN_PRICE)} onClick={() => owned(selected) ? shop.equip(selected) : shop.buy(selected)}>
            {worn === selected ? "Đang sử dụng" : owned(selected) ? "Sử dụng" : <><Gem className="h-4 w-4" /> Mở khóa · {SKIN_PRICE} Gem</>}
          </button>
        </div>
        {selected === DEFAULT_SKIN ? <SkinArt skin={selected} user={user} level={1} className="mx-auto w-28" /> : (
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {Array.from({length:12}, (_,i) => (
              <div key={i} className="rounded-lg border border-surface-line bg-surface-card px-2 pb-2 text-center">
                <SkinArt skin={selected} user={user} level={i+1} className="mx-auto w-full max-w-28" />
                <p className="text-xs font-medium tabular-nums">{i+1} giờ</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </dialog>
  );
}
