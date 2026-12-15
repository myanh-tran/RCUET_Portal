import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { SPIRITS } from "../../lib/shrine.js";
import { CardBack, CardFront } from "./FortuneCard.jsx";
import { CatDescentScene, MangoZoomScene } from "./ShrineArt.jsx";

// Timeline (seconds). Cat: the sky opens 0.3–1.2, the cat descends 0.5–2.75 while the camera
// tilts down 0.9–2.75, lands, beckons 2.95, nods 3.15. Mango: the camera zooms into the tree
// 0.4–1.4, the mango wakes 1.45, falls 2.0 while the camera pulls back, lands 2.55, waves 3.05.
// Both: the card leaves at CARD_AT, flips at +0.7, the reveal runs +1.05 to +1.6.
// index.css reads CARD_AT through the --card-at variable.
export const CARD_AT = 3.4;
export const RITUAL_MS = Math.round((CARD_AT + 1.65) * 1000);

function SparkleBurst({ count, color }) {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 + (index % 2 ? 0.18 : 0);
    const distance = 150 + (index % 3) * 45;
    return (
      <span
        key={index}
        className="rt ritual-sparkle pointer-events-none absolute left-1/2 top-1/2 -ml-2 -mt-3 text-xl"
        style={{
          color,
          "--dx": `${Math.round(Math.cos(angle) * distance)}px`,
          "--dy": `${Math.round(Math.sin(angle) * distance)}px`,
          animationDelay: `${CARD_AT + 1.1 + (index % 4) * 0.05}s`,
        }}
        aria-hidden="true"
      >
        ✦
      </span>
    );
  });
}

export function Ritual({ draw, spirit, done, instant, onSkip, onAgain, onAccept }) {
  const skipRef = useRef(null);
  const acceptRef = useRef(null);
  const tier = draw.tier;
  const cat = spirit === "cat";
  const name = SPIRITS[spirit].name;

  useEffect(() => {
    (done ? acceptRef : skipRef).current?.focus({ preventScroll: true });
  }, [done, draw.key]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${name} gieo quẻ`}
      className={`fixed inset-0 z-[70] overflow-hidden bg-slate-950 text-white ${instant ? "ritual-instant" : ""}`}
      style={{ "--card-at": `${CARD_AT}s` }}
      onClick={done ? undefined : onSkip}
    >
      <div key={draw.key} className="absolute inset-0">
        <div className="rt ritual-scene absolute inset-0">
          {cat ? <CatDescentScene worry={tier.worry} /> : <MangoZoomScene worry={tier.worry} />}
        </div>
        {tier.shake && <div className="rt ritual-dim pointer-events-none absolute inset-0" />}

        <div className="pointer-events-none absolute inset-x-0 bottom-[30%] top-0 flex flex-col items-center justify-center gap-5 px-4 pt-14">
          <div className="relative">
            <div
              className="rt ritual-glow pointer-events-none absolute -inset-x-[45%] -inset-y-[25%] rounded-full"
              style={{ background: `radial-gradient(closest-side, ${tier.glow}d9, ${tier.glow}40 55%, transparent)` }}
            />
            {tier.rays && (
              <div className="rt ritual-rays pointer-events-none absolute -inset-[70%]">
                <div
                  className="ritual-rays-spin h-full w-full"
                  style={{ background: `repeating-conic-gradient(from 0deg, ${tier.glow}55 0deg 7deg, transparent 7deg 18deg)` }}
                />
              </div>
            )}
            {tier.foil && <div className="rt card-rainbow-in pointer-events-none absolute -inset-1 rounded-[18px]"><div className="card-rainbow h-full w-full rounded-[18px]" /></div>}
            <SparkleBurst count={tier.sparkles} color={tier.glow} />
            <div className="rt card-deliver relative" style={{ "--from-y": cat ? "42vh" : "37vh" }}>
              <div className={tier.shake ? "rt card-shake" : ""}>
                <div className="rt card-flip relative h-[min(50vh,410px)] w-[min(80vw,calc(min(50vh,410px)*0.74))]">
                  <div className="card-face shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
                    <CardBack spirit={spirit} />
                  </div>
                  <div className="card-face card-front shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
                    <CardFront fortune={draw.fortune} number={draw.number} spirit={spirit} animate revealAt={CARD_AT + 1.1} />
                    {tier.foil && <div className="rt card-foil pointer-events-none absolute inset-0 rounded-[14px]" />}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            className={`rt ritual-actions flex gap-3 ${done ? "pointer-events-auto" : "pointer-events-none"}`}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="h-11 rounded-lg border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur transition duration-150 ease-out hover:bg-white/20 active:scale-[0.97]"
              onClick={onAgain}
            >
              Xin quẻ khác
            </button>
            <button
              ref={acceptRef}
              type="button"
              className="h-11 rounded-lg bg-white px-6 text-sm font-semibold text-slate-900 shadow-lg transition duration-150 ease-out hover:bg-slate-100 active:scale-[0.97]"
              onClick={onAccept}
            >
              Nhận quẻ
            </button>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-4 sm:p-6">
        <p className="rounded-full bg-black/35 px-3 py-1.5 text-xs font-semibold backdrop-blur">
          {done ? `${name} ban quẻ ${tier.level}` : cat ? "Mèo Thần đang giáng trần…" : "Xoài Thần đang tỉnh giấc…"}
        </p>
        {done ? (
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-full bg-black/35 backdrop-blur transition duration-150 ease-out hover:bg-black/50 active:scale-[0.97]"
            onClick={onAccept}
            aria-label="Nhận quẻ và đóng"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            ref={skipRef}
            type="button"
            className="rounded-full bg-black/35 px-3 py-1.5 text-xs font-semibold backdrop-blur transition duration-150 ease-out hover:bg-black/50 active:scale-[0.97]"
            onClick={(event) => {
              event.stopPropagation();
              onSkip();
            }}
          >
            Bỏ qua
          </button>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {done ? `${tier.level}. ${draw.fortune.text}` : ""}
      </p>
    </div>
  );
}
