"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { playClick } from "@/lib/audio";
import type { Chapter } from "@/lib/chapters";
import { BASE_PRICE, FINISHES, STORAGE, priceFor } from "@/lib/config";
import type { StorageValue } from "@/lib/config";
import { useUIStore } from "@/lib/store";

const SPECS = [
  { label: "Display", a: 6.3, b: 6.8, suffix: '"', decimals: 1 },
  { label: "Camera", a: 50, b: 200, suffix: " MP", decimals: 0 },
  { label: "Battery", a: 5000, b: 5800, suffix: " mAh", decimals: 0 },
  { label: "Weight", a: 137, b: 152, suffix: " g", decimals: 0 },
];

function CompareSlider() {
  const [mix, setMix] = useState(0.42);

  return (
    <div className="relative">
      <div className="mb-4 flex items-baseline justify-between">
        <span className="text-[9px] uppercase tracking-[0.22em] text-paper/45">Compare models</span>
        <span className="text-[9px] uppercase tracking-[0.18em] text-champagne">
          {Math.round((1 - mix) * 100)}% ONE / {Math.round(mix * 100)}% PRO
        </span>
      </div>

      <div className="relative h-[200px] overflow-hidden rounded-[3px] border border-white/10 bg-ink/70">
        <div className="absolute inset-0 p-4">
          <span className="text-[10px] uppercase tracking-[0.24em] text-paper/35">NOEMA ONE</span>
          <div className="mt-4 space-y-2">
            {SPECS.map((spec) => (
              <div key={spec.label} className="border-b border-white/10 pb-1.5">
                <span className="block text-[9px] uppercase tracking-[0.18em] text-paper/35">
                  {spec.label}
                </span>
                <span className="mt-1 block font-serif text-[17px] italic text-paper/80">
                  {spec.a.toLocaleString("en-US", {
                    minimumFractionDigits: spec.decimals,
                    maximumFractionDigits: spec.decimals,
                  })}
                  {spec.suffix}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          className="absolute inset-0 p-4"
          style={{ clipPath: `inset(0 0 0 ${mix * 100}%)` }}
        >
          <span className="text-[10px] uppercase tracking-[0.24em] text-champagne">NOEMA ONE PRO</span>
          <div className="mt-4 space-y-2">
            {SPECS.map((spec) => (
              <div key={spec.label} className="border-b border-champagne/20 pb-1.5">
                <span className="block text-[9px] uppercase tracking-[0.18em] text-champagne/70">
                  {spec.label}
                </span>
                <span className="mt-1 block font-serif text-[17px] italic text-paper">
                  {spec.b.toLocaleString("en-US", {
                    minimumFractionDigits: spec.decimals,
                    maximumFractionDigits: spec.decimals,
                  })}
                  {spec.suffix}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-px bg-champagne"
          style={{ left: `${mix * 100}%` }}
        />

        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(mix * 100)}
          onChange={(event) => setMix(Number(event.target.value) / 100)}
          aria-label="Compare NOEMA ONE with NOEMA ONE Pro"
          aria-valuetext={`${Math.round((1 - mix) * 100)} percent ONE, ${Math.round(mix * 100)} percent Pro`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>

      <div className="mt-3 space-y-1">
        {SPECS.map((spec) => {
          const value = spec.a + (spec.b - spec.a) * mix;
          const delta = spec.b - spec.a;
          return (
            <div key={spec.label} className="flex items-baseline justify-between text-[10px]">
              <span className="uppercase tracking-[0.16em] text-paper/35">{spec.label}</span>
              <span className="tabular-nums text-paper/70">
                {value.toLocaleString("en-US", {
                  minimumFractionDigits: spec.decimals,
                  maximumFractionDigits: spec.decimals,
                })}
                {spec.suffix}
                <span className="ml-2 text-champagne">+{delta.toLocaleString("en-US")}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function BuyChapter({ chapter }: { chapter: Chapter }) {
  const colorIndex = useUIStore((state) => state.colorIndex);
  const storage = useUIStore((state) => state.storage);
  const setStorage = useUIStore((state) => state.setStorage);
  const button = useRef<HTMLButtonElement>(null);
  const [delivery, setDelivery] = useState("");
  const [reserved, setReserved] = useState(false);

  const finish = FINISHES[colorIndex] ?? FINISHES[1];
  const price = priceFor(colorIndex, storage);

  useEffect(() => {
    const date = new Date(Date.now() + finish.deliveryDays * 86_400_000);
    setDelivery(
      date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
    );
  }, [finish.deliveryDays]);

  const onMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!button.current) return;
    const bounds = button.current.getBoundingClientRect();
    const x = (event.clientX - bounds.left - bounds.width / 2) * 0.16;
    const y = (event.clientY - bounds.top - bounds.height / 2) * 0.32;
    button.current.style.transform = `translate(${x}px, ${y}px)`;
  };

  const onLeave = () => {
    if (button.current) button.current.style.transform = "translate(0px, 0px)";
  };

  return (
    <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1600px] items-center px-5 pb-[5.5rem] pt-[5.5rem] md:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[min(70vw,900px)] bg-gradient-to-r from-ink/90 via-ink/50 to-transparent"
      />

      <div className="relative z-10 grid w-full grid-cols-1 gap-8 lg:grid-cols-[minmax(320px,440px)_1fr]">
        <div>
          <div className="eyebrow flex items-center gap-3">
            <span className="text-champagne">{chapter.number}</span>
            <span aria-hidden="true" className="h-px w-8 bg-white/20" />
            <span>{chapter.kicker}</span>
          </div>
          <h2 className="mt-4 font-serif text-[clamp(2.4rem,5vw,4rem)] italic leading-[0.9] text-paper">
            {chapter.title}
          </h2>

          <div className="mt-5 flex items-baseline gap-1">
            <span className="font-serif text-[clamp(2.4rem,5vw,3.8rem)] italic leading-none text-paper">
              ${price}
            </span>
            <span className="ml-2 text-[9px] uppercase tracking-[0.2em] text-paper/35">
              from ${BASE_PRICE}
            </span>
          </div>

          <p className="mt-2 text-[11px] text-paper/45">
            {finish.name} · {storage} GB · delivery {delivery || "—"}
          </p>

          <div className="mt-5" role="group" aria-label="Choose storage">
            <span className="text-[9px] uppercase tracking-[0.24em] text-paper/35">Storage</span>
            <div className="mt-3 flex gap-2">
              {STORAGE.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    setStorage(option.value as StorageValue);
                    playClick();
                  }}
                  aria-pressed={storage === option.value}
                  aria-label={`${option.value} gigabytes`}
                  className={[
                    "rounded-full border px-4 py-2 text-[10px] tabular-nums tracking-[0.12em] transition-all duration-300 ease-expo active:scale-95 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-champagne",
                    storage === option.value
                      ? "border-champagne bg-champagne/10 text-paper"
                      : "border-white/15 text-paper/45 hover:border-white/40",
                  ].join(" ")}
                >
                  {option.value} GB
                </button>
              ))}
            </div>
          </div>

          <button
            ref={button}
            type="button"
            onPointerMove={onMove}
            onPointerLeave={onLeave}
            onClick={() => {
              setReserved(true);
              playClick();
            }}
            aria-label={`Pre-order NOEMA ONE for $${price}`}
            className="mt-6 w-full max-w-[320px] rounded-full bg-champagne px-8 py-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-ink transition-[transform,background-color] duration-300 ease-expo active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper"
          >
            {reserved ? "Reserved — thank you" : "Pre-order"}
          </button>
          {reserved && (
            <p className="mt-3 text-[10px] text-champagne/80" role="status">
              Confirmation sent. Your {finish.name} is reserved for delivery {delivery}.
            </p>
          )}
        </div>

        <div className="max-w-[560px] justify-self-end">
          <CompareSlider />
        </div>
      </div>
    </div>
  );
}
