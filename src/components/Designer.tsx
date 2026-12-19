"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCart } from "@/components/CartProvider";
import ApparelMockup from "@/components/ApparelMockup";
import { CURRENCY, type Product } from "@/lib/catalog";
import {
  FONTS,
  hitTest,
  isLight,
  readImageFile,
  renderLayers,
  type Bounds,
  type Layer,
} from "@/lib/design";

const Viewer3D = dynamic(() => import("@/components/Viewer3D"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center text-sm text-violet-700">جارٍ تحميل المجسّم ثلاثي الأبعاد…</div>
  ),
});

const uid = () => Math.random().toString(36).slice(2, 10);

function exportDesign(c: HTMLCanvasElement) {
  const webp = c.toDataURL("image/webp", 0.92);
  return webp.startsWith("data:image/webp") ? webp : c.toDataURL("image/png");
}

export default function Designer({ product }: { product: Product }) {
  const { w: W, h: H } = product.canvas;
  const { add } = useCart();
  const isApparel = product.category === "apparel";

  const [colorId, setColorId] = useState(product.colors[0].id);
  const [size, setSize] = useState(product.sizes?.[1] ?? "");
  const [qty, setQty] = useState(1);
  const [layers, setLayers] = useState<Layer[]>([]);
  const [selId, setSelId] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [version, setVersion] = useState(0);
  const [designUrl, setDesignUrl] = useState<string | null>(null);
  const [hot, setHot] = useState(true);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");
  const [outCanvas, setOutCanvas] = useState<HTMLCanvasElement | null>(null);

  const edRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const bounds = useRef<Bounds[]>([]);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);

  const color = product.colors.find((c) => c.id === colorId) ?? product.colors[0];
  const isMug = product.kind === "mug";

  // colours for the mockup / 3D model
  const bodyHex = isApparel
    ? color.hex
    : product.colorTarget === "inside"
      ? "#fafafa"
      : color.hex;
  const innerHex = product.colorTarget === "inside" ? color.hex : isMug ? "#fafafa" : "#d4d4d8";
  const handleHex = product.colorTarget === "inside" ? color.hex : product.magic ? "#141414" : bodyHex;
  const lidHex = isLight(bodyHex) ? "#26262b" : "#46464e";
  const editorBg = product.magic ? "#f4f4f5" : bodyHex;
  const darkBg = !isLight(editorBg);

  useEffect(() => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    setOutCanvas(c);
  }, [W, H]);

  // load fonts used by text layers, then repaint
  const fontKey = useMemo(
    () => layers.filter((l) => l.type === "text").map((l) => `${l.font}::${l.text}`).join("|"),
    [layers],
  );
  useEffect(() => {
    if (!fontKey) return;
    const jobs = fontKey.split("|").map((k) => {
      const [f, t] = k.split("::");
      return Promise.all([
        document.fonts.load(`700 40px "${f}"`, t || "ab"),
        document.fonts.load(`400 40px "${f}"`, t || "ab"),
      ]);
    });
    Promise.all(jobs).then(() => setTick((n) => n + 1)).catch(() => {});
  }, [fontKey]);

  // render the clean design (texture source)
  useEffect(() => {
    if (!outCanvas) return;
    const ctx = outCanvas.getContext("2d")!;
    bounds.current = renderLayers(ctx, W, H, layers, () => setTick((n) => n + 1));
    setVersion((v) => v + 1);
  }, [outCanvas, layers, tick, W, H]);

  // editor canvas (with guides and selection)
  useEffect(() => {
    const ed = edRef.current;
    if (!ed || !outCanvas) return;
    const ctx = ed.getContext("2d")!;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = editorBg;
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(outCanvas, 0, 0);
    ctx.save();
    ctx.setLineDash([14, 12]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = darkBg ? "rgba(255,255,255,0.35)" : "rgba(76,29,149,0.35)";
    ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.beginPath();
    ctx.moveTo(W / 2, 0);
    ctx.lineTo(W / 2, H);
    ctx.moveTo(0, H / 2);
    ctx.lineTo(W, H / 2);
    ctx.globalAlpha = 0.35;
    ctx.stroke();
    ctx.restore();
    const b = bounds.current.find((x) => x.id === selId);
    if (b) {
      ctx.save();
      ctx.translate(b.cx, b.cy);
      ctx.rotate((b.rot * Math.PI) / 180);
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 4;
      ctx.setLineDash([]);
      ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
      ctx.restore();
    }
  }, [version, selId, editorBg, darkBg, outCanvas, W, H]);

  // small preview of the design for the 2D apparel mockup
  useEffect(() => {
    if (!isApparel || !outCanvas) return;
    const t = setTimeout(() => {
      if (!layers.length) return setDesignUrl(null);
      const c = document.createElement("canvas");
      c.width = 700;
      c.height = Math.round((700 * H) / W);
      c.getContext("2d")!.drawImage(outCanvas, 0, 0, c.width, c.height);
      setDesignUrl(c.toDataURL("image/png"));
    }, 120);
    return () => clearTimeout(t);
  }, [version, isApparel, outCanvas, layers.length, W, H]);

  const sel = layers.find((l) => l.id === selId) ?? null;

  const patch = useCallback((id: string, p: Partial<Layer>) => {
    setLayers((ls) => ls.map((l) => (l.id === id ? { ...l, ...p } : l)));
  }, []);

  const addText = () => {
    const l: Layer = {
      id: uid(),
      type: "text",
      text: "نصّك هنا",
      font: "Cairo",
      color: darkBg ? "#ffffff" : "#4c1d95",
      bold: true,
      src: "",
      x: 0.5,
      y: 0.5,
      scale: isMug ? 0.22 : 0.13,
      rotation: 0,
    };
    setLayers((ls) => [...ls, l]);
    setSelId(l.id);
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    setError("");
    if (!f.type.startsWith("image/")) return setError("الرجاء اختيار ملف صورة");
    try {
      const src = await readImageFile(f);
      const img = new Image();
      img.onload = () => {
        const ar = img.naturalHeight / img.naturalWidth;
        let wf = isApparel ? 0.6 : 0.4;
        if (wf * W * ar > 0.85 * H) wf = (0.85 * H) / (ar * W);
        const l: Layer = {
          id: uid(),
          type: "image",
          text: "",
          font: "",
          color: "#000",
          bold: false,
          src,
          x: 0.5,
          y: 0.5,
          scale: wf,
          rotation: 0,
        };
        setLayers((ls) => [...ls, l]);
        setSelId(l.id);
      };
      img.src = src;
    } catch {
      setError("تعذّر قراءة الصورة");
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const toCanvasXY = (e: React.PointerEvent) => {
    const r = edRef.current!.getBoundingClientRect();
    return { px: ((e.clientX - r.left) * W) / r.width, py: ((e.clientY - r.top) * H) / r.height };
  };

  const onDown = (e: React.PointerEvent) => {
    const { px, py } = toCanvasXY(e);
    const id = hitTest(bounds.current, px, py);
    setSelId(id);
    if (id) {
      const l = layers.find((x) => x.id === id)!;
      drag.current = { id, dx: l.x * W - px, dy: l.y * H - py };
      edRef.current!.setPointerCapture(e.pointerId);
    }
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const { px, py } = toCanvasXY(e);
    patch(d.id, {
      x: Math.min(1, Math.max(0, (px + d.dx) / W)),
      y: Math.min(1, Math.max(0, (py + d.dy) / H)),
    });
  };
  const onUp = () => {
    drag.current = null;
  };

  const remove = () => {
    if (!sel) return;
    setLayers((ls) => ls.filter((l) => l.id !== sel.id));
    setSelId(null);
  };
  const toFront = () => {
    if (!sel) return;
    setLayers((ls) => [...ls.filter((l) => l.id !== sel.id), sel]);
  };

  const addToCart = () => {
    setError("");
    const design = layers.length && outCanvas ? exportDesign(outCanvas) : null;
    const options: Record<string, string> = { [product.colorLabel]: color.label };
    if (isApparel) options["المقاس"] = size;
    if (design) options["تصميم مخصص"] = "نعم";
    const ok = add({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      options,
      swatch: color.hex,
      qty,
      design,
    });
    if (!ok) {
      setError("تعذّر حفظ التصميم في السلة (الصورة كبيرة جداً). جرّب صورة أصغر أو أنهِ الطلبات الحالية أولاً.");
      return;
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 6000);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Preview */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-100 via-white to-amber-50 p-3 shadow-lg ring-1 ring-violet-200">
          <div className="absolute right-4 top-4 z-10 rounded-full bg-violet-700 px-3 py-1 text-xs font-bold text-white shadow">
            معاينة واقعية 3D
          </div>
          <div className={isApparel ? "py-4" : "h-[420px] sm:h-[520px]"}>
            {isApparel ? (
              <ApparelMockup product={product} colorHex={color.hex} designUrl={designUrl} />
            ) : (
              <Viewer3D
                kind={product.kind as "mug" | "bottle" | "thermos"}
                bodyColor={bodyHex}
                innerColor={innerHex}
                handleColor={handleHex}
                lidColor={lidHex}
                magic={!!product.magic}
                hot={hot}
                canvas={outCanvas}
                version={version}
              />
            )}
          </div>
          <p className="pb-1 text-center text-xs text-slate-500">
            {isApparel ? "حرّك الماوس فوق الصورة لرؤية المجسّم بزوايا مختلفة" : "اسحب بالماوس أو إصبعك لتدوير المنتج، وكبّر بالتمرير"}
          </p>
          {product.magic && (
            <div className="mt-2 flex justify-center">
              <button
                onClick={() => setHot((h) => !h)}
                className={`rounded-full px-5 py-2 text-sm font-bold shadow transition ${
                  hot ? "bg-orange-500 text-white" : "bg-slate-800 text-white"
                }`}
              >
                {hot ? "☕ مشروب ساخن: التصميم ظاهر (اضغط لإظهار الكأس بارداً)" : "🧊 الكأس بارد: اضغط لصبّ مشروب ساخن"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-5">
        <div className="rounded-3xl bg-white p-5 shadow ring-1 ring-slate-200">
          <h1 className="text-2xl font-extrabold text-slate-900">{product.name}</h1>
          <p className="mt-1 text-sm leading-6 text-slate-600">{product.desc}</p>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-violet-700">
              {product.price} {CURRENCY}
            </span>
            <span className="text-sm text-slate-500">للقطعة · الدفع عند الاستلام</span>
          </div>

          {product.colors.length > 1 && (
            <div className="mt-5">
              <div className="mb-2 text-sm font-bold text-slate-700">
                {product.colorLabel}: <span className="font-normal text-violet-700">{color.label}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c.id}
                    title={c.label}
                    onClick={() => setColorId(c.id)}
                    className={`h-9 w-9 rounded-full border-2 transition ${
                      c.id === colorId ? "scale-110 border-violet-600 ring-2 ring-violet-300" : "border-slate-300"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>
          )}

          {isApparel && (
            <div className="mt-5">
              <div className="mb-2 text-sm font-bold text-slate-700">المقاس</div>
              <div className="flex flex-wrap gap-2">
                {product.sizes!.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`min-w-12 rounded-xl border px-3 py-2 text-sm font-bold ${
                      s === size ? "border-violet-600 bg-violet-600 text-white" : "border-slate-300 bg-white text-slate-700"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Design tools */}
        <div className="rounded-3xl bg-white p-5 shadow ring-1 ring-slate-200">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-slate-900">🎨 صمّم منتجك</h2>
            <div className="flex gap-2">
              <button onClick={addText} className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-700">
                + إضافة نص
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-white hover:bg-amber-600"
              >
                + رفع صورة
              </button>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border-2 border-dashed border-violet-200 bg-slate-50 p-2">
            <canvas
              ref={edRef}
              width={W}
              height={H}
              className="mx-auto block h-auto w-full max-w-full touch-none rounded-lg"
              style={{ cursor: drag.current ? "grabbing" : "crosshair" }}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            مساحة الطباعة {isMug ? "(تلتف حول الكأس)" : ""}: اسحب العناصر لتحريكها وشاهد النتيجة مباشرة على المجسّم.
          </p>

          {layers.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {layers.map((l, i) => (
                <button
                  key={l.id}
                  onClick={() => setSelId(l.id)}
                  className={`max-w-40 truncate rounded-full px-3 py-1 text-xs font-bold ${
                    l.id === selId ? "bg-amber-500 text-white" : "bg-violet-100 text-violet-800"
                  }`}
                >
                  {l.type === "text" ? `نص: ${l.text.slice(0, 12) || "…"}` : `صورة ${i + 1}`}
                </button>
              ))}
            </div>
          )}

          {sel && (
            <div className="mt-4 space-y-3 rounded-2xl bg-violet-50 p-4">
              {sel.type === "text" && (
                <>
                  <textarea
                    value={sel.text}
                    rows={2}
                    onChange={(e) => patch(sel.id, { text: e.target.value })}
                    className="w-full rounded-xl border border-violet-200 bg-white p-2 text-sm outline-none focus:ring-2 focus:ring-violet-400"
                    placeholder="اكتب النص هنا"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={sel.font}
                      onChange={(e) => patch(sel.id, { font: e.target.value })}
                      className="rounded-xl border border-violet-200 bg-white px-2 py-2 text-sm"
                    >
                      {FONTS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center gap-2 text-sm font-bold text-slate-700">
                      اللون
                      <input
                        type="color"
                        value={sel.color}
                        onChange={(e) => patch(sel.id, { color: e.target.value })}
                        className="h-9 w-12 cursor-pointer rounded border border-violet-200 bg-white"
                      />
                    </label>
                    <button
                      onClick={() => patch(sel.id, { bold: !sel.bold })}
                      className={`rounded-xl px-3 py-2 text-sm font-extrabold ${sel.bold ? "bg-violet-600 text-white" : "bg-white text-slate-700"}`}
                    >
                      B
                    </button>
                  </div>
                </>
              )}
              <label className="block text-sm font-bold text-slate-700">
                الحجم
                <input
                  type="range"
                  min={sel.type === "text" ? 0.04 : 0.08}
                  max={sel.type === "text" ? 0.5 : 1}
                  step={0.005}
                  value={sel.scale}
                  onChange={(e) => patch(sel.id, { scale: Number(e.target.value) })}
                  className="w-full accent-violet-600"
                />
              </label>
              <label className="block text-sm font-bold text-slate-700">
                التدوير ({Math.round(sel.rotation)}°)
                <input
                  type="range"
                  min={-180}
                  max={180}
                  step={1}
                  value={sel.rotation}
                  onChange={(e) => patch(sel.id, { rotation: Number(e.target.value) })}
                  className="w-full accent-violet-600"
                />
              </label>
              <div className="flex gap-2">
                <button onClick={() => patch(sel.id, { x: 0.5, y: 0.5 })} className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-700">
                  توسيط
                </button>
                <button onClick={toFront} className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-700">
                  إحضار للأمام
                </button>
                <button onClick={remove} className="rounded-xl bg-red-100 px-3 py-2 text-xs font-bold text-red-700">
                  حذف
                </button>
              </div>
            </div>
          )}
          {error && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        </div>

        {/* Add to cart */}
        <div className="rounded-3xl bg-white p-5 shadow ring-1 ring-slate-200">
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-xl border border-slate-300">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-4 py-2 text-lg font-bold">
                −
              </button>
              <span className="w-8 text-center font-bold">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(100, q + 1))} className="px-4 py-2 text-lg font-bold">
                +
              </button>
            </div>
            <button
              onClick={addToCart}
              className="flex-1 rounded-xl bg-gradient-to-l from-violet-700 to-violet-500 px-5 py-3 text-base font-extrabold text-white shadow-lg hover:brightness-110"
            >
              أضف إلى السلة · {product.price * qty} {CURRENCY}
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {layers.length ? "سيتم تنفيذ طلبك بالتصميم الذي أنشأته." : "لم تضف تصميماً: سيتم تجهيز المنتج سادة. يمكنك إضافة نص أو صورة أعلاه."}
          </p>
          {added && (
            <div className="mt-3 flex items-center justify-between rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-800">
              ✓ تمت الإضافة إلى السلة
              <Link href="/cart" className="rounded-lg bg-emerald-600 px-3 py-1 text-white">
                عرض السلة
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
