import { SPIRITS, tierOf } from "../../lib/shrine.js";
import { CatMark, MangoMark } from "./ShrineArt.jsx";

const PAPER = "radial-gradient(120% 80% at 50% 0%, #FFFDF6 0%, #FBF6EA 55%, #F2E9D2 100%)";
const GOLD = "#D6B25E";

export function Stamp({ tier, animate = false }) {
  const longest = Math.max(...tier.stamp.map((word) => word.length));
  return (
    <div
      className={`grid h-[60px] w-[60px] shrink-0 place-items-center rounded-[3px] border-2 text-center font-serif font-bold leading-[1.2] opacity-90 ${animate ? "rt card-stamp" : ""}`}
      style={{
        fontSize: longest > 5 ? "9.5px" : "11.5px",
        color: tier.ink,
        borderColor: tier.ink,
        transform: "rotate(-8deg)",
        boxShadow: `inset 0 0 0 2px #FBF6EA, inset 0 0 0 3px ${tier.ink}`,
      }}
      aria-hidden="true"
    >
      <span>
        {tier.stamp[0]}
        <br />
        {tier.stamp[1]}
      </span>
    </div>
  );
}

function Ornament({ color }) {
  return (
    <div className="flex w-full items-center gap-2" style={{ color }} aria-hidden="true">
      <span className="h-px flex-1 bg-current opacity-30" />
      <span className="h-1.5 w-1.5 rotate-45 bg-current opacity-70" />
      <span className="h-px flex-1 bg-current opacity-30" />
    </div>
  );
}

// The printed side. animate=true staggers the stars and lands the stamp after the flip.
export function CardFront({ fortune, number, spirit, animate = false, revealAt = 4.5 }) {
  const tier = tierOf(fortune.level);
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[14px] text-stone-800" style={{ background: PAPER }}>
      <div className="pointer-events-none absolute inset-2.5 rounded-[10px] border" style={{ borderColor: `${tier.ink}66` }} />
      <div className="pointer-events-none absolute inset-[14px] rounded-[7px] border" style={{ borderColor: `${tier.ink}26` }} />
      <div className="relative flex flex-1 flex-col items-center px-6 pb-5 pt-7 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-stone-500">Quẻ số {number}</p>
        <div className="flex w-full flex-1 flex-col items-center justify-center py-3">
          <p className="font-serif text-[clamp(28px,4.6vh,38px)] font-bold leading-none" style={{ color: tier.ink }}>
            {fortune.level}
          </p>
          <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold tracking-wide" style={{ color: tier.ink }}>
            {tier.rarity}
            {tier.stars > 0 && (
              <span className="flex text-sm tracking-normal">
                {Array.from({ length: tier.stars }, (_, index) => (
                  <span key={index} className={animate ? "rt card-star inline-block" : "inline-block"} style={animate ? { animationDelay: `${revealAt + index * 0.07}s` } : undefined}>
                    ★
                  </span>
                ))}
              </span>
            )}
          </p>
          <div className="my-5 w-2/3">
            <Ornament color={tier.ink} />
          </div>
          <p className="text-[clamp(13.5px,2vh,15px)] leading-relaxed text-stone-700">{fortune.text}</p>
        </div>
        <div className="flex w-full items-end justify-between">
          <p className="pb-1 text-left text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
            {SPIRITS[spirit]?.name || "Thần"} ban
          </p>
          <Stamp tier={tier} animate={animate} />
        </div>
      </div>
    </div>
  );
}

export function CardBack({ spirit }) {
  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[14px]"
      style={{
        backgroundColor: "#134049",
        backgroundImage:
          "repeating-linear-gradient(45deg, rgba(214,178,94,0.07) 0 2px, transparent 2px 14px), radial-gradient(90% 70% at 50% 40%, #1f6672 0%, #134049 60%, #0c2c33 100%)",
      }}
    >
      <div className="pointer-events-none absolute inset-2.5 rounded-[10px] border" style={{ borderColor: `${GOLD}99` }} />
      <div className="pointer-events-none absolute inset-[15px] rounded-[7px] border" style={{ borderColor: `${GOLD}40` }} />
      {["left-[18px] top-[18px]", "right-[18px] top-[18px]", "bottom-[18px] left-[18px]", "bottom-[18px] right-[18px]"].map((spot) => (
        <span key={spot} className={`absolute h-2 w-2 rotate-45 ${spot}`} style={{ backgroundColor: GOLD }} aria-hidden="true" />
      ))}
      <div className="grid h-28 w-28 place-items-center rounded-full" style={{ backgroundColor: "#FBF6EA", boxShadow: `0 0 0 3px ${GOLD}, 0 0 0 8px rgba(214,178,94,0.18)` }}>
        {spirit === "cat" ? <CatMark className="h-20 w-20" /> : <MangoMark className="h-20 w-20" />}
      </div>
      <p className="mt-6 font-serif text-2xl font-bold tracking-[0.2em]" style={{ color: GOLD }}>
        QUẺ VÍA
      </p>
      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.4em]" style={{ color: `${GOLD}B3` }}>
        RCUET
      </p>
    </div>
  );
}
