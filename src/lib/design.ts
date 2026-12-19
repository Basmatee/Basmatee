export type Layer = {
  id: string;
  type: "text" | "image";
  text: string;
  font: string;
  color: string;
  bold: boolean;
  src: string;
  /** center position as fraction of the canvas */
  x: number;
  y: number;
  /** text: font size as fraction of canvas height; image: width as fraction of canvas width */
  scale: number;
  rotation: number;
};

export type Bounds = { id: string; cx: number; cy: number; w: number; h: number; rot: number };

export const FONTS = [
  { id: "Cairo", label: "كايرو" },
  { id: "Tajawal", label: "تجوال" },
  { id: "Lalezar", label: "لاليزار" },
  { id: "Reem Kufi", label: "ريم كوفي" },
  { id: "Amiri", label: "أميري (خط نسخ)" },
  { id: "Changa", label: "تشانجا" },
  { id: "Pacifico", label: "Pacifico" },
  { id: "Bebas Neue", label: "Bebas Neue" },
];

const imageCache = new Map<string, HTMLImageElement>();
const pending = new Set<string>();

function getImage(src: string, onLoad: () => void): HTMLImageElement | null {
  const hit = imageCache.get(src);
  if (hit) return hit;
  if (!pending.has(src)) {
    pending.add(src);
    const img = new Image();
    img.onload = () => {
      imageCache.set(src, img);
      pending.delete(src);
      onLoad();
    };
    img.onerror = () => pending.delete(src);
    img.src = src;
  }
  return null;
}

export function renderLayers(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  layers: Layer[],
  onAsyncLoad: () => void,
): Bounds[] {
  ctx.clearRect(0, 0, W, H);
  const out: Bounds[] = [];
  for (const l of layers) {
    ctx.save();
    ctx.translate(l.x * W, l.y * H);
    ctx.rotate((l.rotation * Math.PI) / 180);
    if (l.type === "text") {
      const fs = l.scale * H;
      ctx.font = `${l.bold ? 700 : 400} ${fs}px "${l.font}", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = l.color;
      const lines = (l.text || " ").split("\n");
      const lh = fs * 1.3;
      let maxW = 0;
      lines.forEach((ln, i) => {
        const y = (i - (lines.length - 1) / 2) * lh;
        ctx.fillText(ln, 0, y);
        maxW = Math.max(maxW, ctx.measureText(ln).width);
      });
      out.push({ id: l.id, cx: l.x * W, cy: l.y * H, w: maxW + fs * 0.2, h: lh * lines.length, rot: l.rotation });
    } else {
      const img = getImage(l.src, onAsyncLoad);
      if (img) {
        const w = l.scale * W;
        const h = (w * img.naturalHeight) / img.naturalWidth;
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
        out.push({ id: l.id, cx: l.x * W, cy: l.y * H, w, h, rot: l.rotation });
      }
    }
    ctx.restore();
  }
  return out;
}

export function hitTest(bounds: Bounds[], px: number, py: number): string | null {
  for (let i = bounds.length - 1; i >= 0; i--) {
    const b = bounds[i];
    const a = (-b.rot * Math.PI) / 180;
    const dx = px - b.cx;
    const dy = py - b.cy;
    const rx = dx * Math.cos(a) - dy * Math.sin(a);
    const ry = dx * Math.sin(a) + dy * Math.cos(a);
    if (Math.abs(rx) <= b.w / 2 && Math.abs(ry) <= b.h / 2) return b.id;
  }
  return null;
}

/** read an uploaded image file and downscale it */
export function readImageFile(file: File, maxSize = 1400): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("img"));
      img.onload = () => {
        const k = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement("canvas");
        c.width = Math.round(img.naturalWidth * k);
        c.height = Math.round(img.naturalHeight * k);
        c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/png"));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function isLight(hex: string) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}
