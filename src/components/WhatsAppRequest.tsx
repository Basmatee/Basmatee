"use client";

import { useState } from "react";
import { WHATSAPP_DISPLAY, whatsappLink } from "@/lib/catalog";

export default function WhatsAppRequest() {
  const [text, setText] = useState("");

  const send = () => {
    const msg = `مرحباً بصمتي 👋\nأرغب بالاستفسار عن / طلب منتج غير معروض في الموقع:\n${text.trim() || "(أرجو التواصل معي)"}`;
    window.open(whatsappLink(msg), "_blank", "noopener");
  };

  return (
    <div className="rounded-3xl border-2 border-dashed border-emerald-400 bg-emerald-50 p-6 md:p-8">
      <div className="grid items-center gap-6 md:grid-cols-[1fr_1.2fr]">
        <div>
          <div className="text-4xl">💬</div>
          <h3 className="mt-2 text-2xl font-extrabold text-emerald-900">لم تجد المنتج الذي تريده؟</h3>
          <p className="mt-2 text-sm leading-7 text-emerald-900/80">
            اطلب أي منتج غير معروض في الموقع (قبعات، أقلام، وسادات، تحف وغيرها) واسأل عنه مباشرةً عبر واتساب
            على الرقم <span dir="ltr" className="font-extrabold">{WHATSAPP_DISPLAY}</span>.
          </p>
        </div>
        <div className="space-y-3">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder="اكتب هنا اسم المنتج الذي تريده وتفاصيله (الكمية، الألوان، الفكرة…)"
            className="w-full rounded-2xl border border-emerald-300 bg-white p-3 text-sm outline-none focus:ring-2 focus:ring-emerald-400"
          />
          <button
            onClick={send}
            className="w-full rounded-2xl bg-emerald-500 px-5 py-3 text-base font-extrabold text-white shadow hover:bg-emerald-600"
          >
            أرسل طلبك عبر واتساب
          </button>
        </div>
      </div>
    </div>
  );
}
