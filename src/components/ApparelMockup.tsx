"use client";

import { useRef, useState } from "react";
import type { Product } from "@/lib/catalog";
import { isLight } from "@/lib/design";

export default function ApparelMockup({
  product,
  colorHex,
  designUrl,
}: {
  product: Product;
  colorHex: string;
  designUrl: string | null;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const src = product.mockup!;
  const pa = product.print!;
  const light = isLight(colorHex);
  const veryLight = light;
  const maskStyle = {
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
    WebkitMaskSize: "100% 100%",
    maskSize: "100% 100%",
  } as const;

  const onMove = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: -py * 12, y: px * 16 });
  };

  return (
    <div
      ref={box}
      className="relative mx-auto aspect-square w-full max-w-[560px]"
      style={{ perspective: 1100 }}
      onPointerMove={onMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <div
        className="absolute bottom-[4%] left-[18%] right-[18%] h-[6%] rounded-[50%] bg-black/25 blur-xl"
        aria-hidden
      />
      <div
        className="relative h-full w-full"
        style={{
          isolation: "isolate",
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: "transform 0.25s ease-out",
          filter: "drop-shadow(0 18px 18px rgba(30,10,60,0.22))",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={product.name} className="absolute inset-0 h-full w-full" draggable={false} />
        {/* fabric color */}
        <div
          className="absolute inset-0"
          style={{
            ...maskStyle,
            backgroundColor: colorHex,
            mixBlendMode: "multiply",
          }}
        />
        {!light && (
          // fold highlights on dark fabrics
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full"
            style={{ mixBlendMode: "screen", opacity: 0.2, filter: "contrast(1.8) brightness(0.55)" }}
          />
        )}
        {/* print */}
        {designUrl && (
          <div
            className="absolute"
            style={{
              left: `${pa.x * 100}%`,
              top: `${pa.y * 100}%`,
              width: `${pa.w * 100}%`,
              height: `${pa.h * 100}%`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={designUrl}
              alt="التصميم"
              className="h-full w-full"
              draggable={false}
              style={{ mixBlendMode: veryLight ? "multiply" : "normal", opacity: 0.96 }}
            />
            {/* fabric folds over the ink */}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `url(${src})`,
                backgroundSize: `${100 / pa.w}% ${100 / pa.h}%`,
                backgroundPosition: `${(pa.x / (1 - pa.w)) * 100}% ${(pa.y / (1 - pa.h)) * 100}%`,
                WebkitMaskImage: `url(${designUrl})`,
                maskImage: `url(${designUrl})`,
                WebkitMaskSize: "100% 100%",
                maskSize: "100% 100%",
                mixBlendMode: "multiply",
                filter: "contrast(2.2) brightness(0.95)",
                opacity: 0.55,
              }}
            />
          </div>
        )}
        {/* global soft light */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            ...maskStyle,
            background:
              "linear-gradient(115deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 35%, rgba(0,0,0,0.12) 100%)",
          }}
        />
      </div>
    </div>
  );
}
