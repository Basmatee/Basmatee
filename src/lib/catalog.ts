export const WHATSAPP_NUMBER = "970569928782";
export const WHATSAPP_DISPLAY = "+970 56-992-8782";
export const CURRENCY = "₪";

export const REGIONS = [
  { id: "west_bank", label: "الضفة الغربية", fee: 20 },
  { id: "jerusalem", label: "القدس", fee: 35 },
  { id: "interior", label: "الداخل المحتل", fee: 60 },
] as const;

export type RegionId = (typeof REGIONS)[number]["id"];

export function regionLabel(id: string) {
  return REGIONS.find((r) => r.id === id)?.label ?? id;
}
export function regionFee(id: string) {
  return REGIONS.find((r) => r.id === id)?.fee ?? 0;
}

export type ColorOption = { id: string; label: string; hex: string };

export type ProductKind = "hoodie" | "tshirt" | "mug" | "bottle" | "thermos";

export type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  category: "apparel" | "drinkware";
  kind: ProductKind;
  desc: string;
  colorLabel: string;
  /** what the color option changes */
  colorTarget: "garment" | "body" | "inside";
  colors: ColorOption[];
  sizes?: string[];
  magic?: boolean;
  /** design canvas pixel size */
  canvas: { w: number; h: number };
  /** apparel print area as fractions of the mockup image */
  print?: { x: number; y: number; w: number; h: number };
  /** transparent garment image used by the 2D mockup */
  mockup?: string;
};

const APPAREL_COLORS: ColorOption[] = [
  { id: "white", label: "أبيض", hex: "#ffffff" },
  { id: "black", label: "أسود", hex: "#1c1c20" },
  { id: "navy", label: "كحلي", hex: "#1e2a4a" },
  { id: "gray", label: "رمادي", hex: "#9ca3af" },
  { id: "red", label: "أحمر", hex: "#c0262d" },
  { id: "royal", label: "أزرق ملكي", hex: "#2f5fd0" },
  { id: "green", label: "أخضر", hex: "#25805a" },
  { id: "pink", label: "وردي", hex: "#f2a3bf" },
];

export const PRODUCTS: Product[] = [
  {
    id: "hoodie",
    name: "هودي مطبوع",
    price: 60,
    image: "/products/hoodie.png",
    mockup: "/products/hoodie.png",
    category: "apparel",
    kind: "hoodie",
    desc: "هودي قطني دافئ بجيب أمامي وقبعة، مع طباعة عالية الجودة حسب تصميمك.",
    colorLabel: "لون الهودي",
    colorTarget: "garment",
    colors: APPAREL_COLORS,
    sizes: ["S", "M", "L", "XL", "XXL"],
    canvas: { w: 1200, h: 1040 },
    print: { x: 0.34, y: 0.33, w: 0.32, h: 0.27 },
  },
  {
    id: "tshirt",
    name: "تي شيرت مطبوع",
    price: 30,
    image: "/products/tshirt.png",
    mockup: "/products/tshirt.png",
    category: "apparel",
    kind: "tshirt",
    desc: "تي شيرت قطني ناعم بقصّة مريحة، مثالي لطباعة اسمك أو شعارك أو صورتك.",
    colorLabel: "لون التي شيرت",
    colorTarget: "garment",
    colors: APPAREL_COLORS,
    sizes: ["S", "M", "L", "XL", "XXL"],
    canvas: { w: 1200, h: 1200 },
    print: { x: 0.33, y: 0.27, w: 0.34, h: 0.34 },
  },
  {
    id: "mug-white",
    name: "كأس أبيض سيراميك",
    price: 20,
    image: "/products/mug-white.jpg",
    category: "drinkware",
    kind: "mug",
    desc: "كأس سيراميك أبيض لامع، طباعة ملونة ثابتة تتحمّل الغسيل.",
    colorLabel: "اللون",
    colorTarget: "body",
    colors: [{ id: "white", label: "أبيض", hex: "#fafafa" }],
    canvas: { w: 1200, h: 560 },
  },
  {
    id: "mug-magic",
    name: "كأس أسود سحري يتغير بالحرارة",
    price: 30,
    image: "/products/mug-magic.jpg",
    category: "drinkware",
    kind: "mug",
    desc: "كأس أسود يكشف تصميمك عند صبّ مشروب ساخن فيه. هدية مميزة ومفاجِئة!",
    colorLabel: "اللون",
    colorTarget: "body",
    colors: [{ id: "black", label: "أسود سحري", hex: "#141414" }],
    magic: true,
    canvas: { w: 1200, h: 560 },
  },
  {
    id: "mug-color",
    name: "كأس أبيض سيراميك ملوّن من الداخل",
    price: 25,
    image: "/products/mug-color.jpg",
    category: "drinkware",
    kind: "mug",
    desc: "كأس أبيض من الخارج وملوّن من الداخل واليد، اختر اللون الذي يعجبك.",
    colorLabel: "لون الداخل واليد",
    colorTarget: "inside",
    colors: [
      { id: "orange", label: "برتقالي", hex: "#f97316" },
      { id: "blue", label: "أزرق", hex: "#2563eb" },
      { id: "red", label: "أحمر", hex: "#dc2626" },
      { id: "green", label: "أخضر", hex: "#16a34a" },
      { id: "pink", label: "وردي", hex: "#ec4899" },
      { id: "yellow", label: "أصفر", hex: "#facc15" },
      { id: "black", label: "أسود", hex: "#1f1f23" },
    ],
    canvas: { w: 1200, h: 560 },
  },
  {
    id: "bottle",
    name: "مطرة ماء",
    price: 30,
    image: "/products/bottle.jpg",
    category: "drinkware",
    kind: "bottle",
    desc: "مطرة ماء عملية للمدرسة والعمل والرياضة، مع طباعة بتصميمك.",
    colorLabel: "لون المطرة",
    colorTarget: "body",
    colors: [
      { id: "white", label: "أبيض", hex: "#f5f5f5" },
      { id: "black", label: "أسود", hex: "#1c1c20" },
      { id: "blue", label: "أزرق", hex: "#2563eb" },
      { id: "pink", label: "وردي", hex: "#f472b6" },
      { id: "green", label: "أخضر", hex: "#16a34a" },
    ],
    canvas: { w: 1000, h: 800 },
  },
  {
    id: "thermos",
    name: "حافظة مشروب حراري",
    price: 45,
    image: "/products/thermos.jpg",
    category: "drinkware",
    kind: "thermos",
    desc: "حافظة ستانلس تحافظ على حرارة مشروبك لساعات، مع تصميمك الخاص.",
    colorLabel: "لون الحافظة",
    colorTarget: "body",
    colors: [
      { id: "white", label: "أبيض", hex: "#f5f5f5" },
      { id: "black", label: "أسود", hex: "#1c1c20" },
      { id: "silver", label: "فضي", hex: "#c3c7ce" },
      { id: "blue", label: "أزرق", hex: "#2563eb" },
      { id: "red", label: "أحمر", hex: "#dc2626" },
    ],
    canvas: { w: 1000, h: 960 },
  },
];

export function getProduct(id: string) {
  return PRODUCTS.find((p) => p.id === id);
}

export const ORDER_STATUSES: Record<string, string> = {
  new: "جديد",
  confirmed: "تم التأكيد",
  shipped: "قيد التوصيل",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

export function whatsappLink(text: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
