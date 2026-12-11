"use client";
/**
 * ★ v6 — الفوتر الجديد «منتصف الليل النيلي»: فوتر موقع غني بعمق بريزم
 *   شريط تدرّج متحرك أعلى السطح + العلامة والوصف + روابط سريعة + تواصل مباشر
 *   + شبكات اجتماعية + حقوق — كل الروابط عبر navigate (لا تُمس الوظائف)
 *   على الجوال: يراعي مساحة شريط التبويبات السفلي (safe-area) كما كان
 */
import { useApp } from "@/lib/app-context";
import { SocialLinks } from "./social-icons";
import { pickTri } from "@/components/tri-input";
import {
  Home, Stethoscope, GraduationCap, Phone, Mail, MapPin, Newspaper, MessageCircleQuestion, Building2,
  type LucideIcon,
} from "lucide-react";
import type { Navigate } from "@/lib/nav";

export default function Footer({ navigate }: { navigate?: Navigate }) {
  const { t, settings, lang } = useApp();
  const s = settings;

  const centerName =
    lang === "ar"
      ? s?.centerName || t("app.name")
      : pickTri(s as unknown as Record<string, unknown>, "centerName", lang) || t("app.name");

  /* روابط سريعة — نفس مفاتيح التنقل الموجودة (لا مفاتيح جديدة) */
  const quickLinks: { icon: LucideIcon; label: string; view: Parameters<Navigate>[0] }[] = [
    { icon: Home, label: t("nav.home"), view: "home" },
    { icon: Stethoscope, label: t("nav.services"), view: "services" },
    { icon: GraduationCap, label: t("nav.courses"), view: "courses" },
    { icon: Newspaper, label: t("nav.articles"), view: "articles" },
    { icon: MessageCircleQuestion, label: t("nav.faq"), view: "faq" },
    { icon: Building2, label: t("nav.about"), view: "about" },
  ];

  const lat = s?.lat || 36.7538;
  const lng = s?.lng || 3.0588;
  const address = s?.address ? pickTri(s as unknown as Record<string, unknown>, "address", lang) : "";

  return (
    <footer className="ait-footer mt-auto w-full pb-[4.75rem] lg:pb-0">
      {/* الشريط العلوي الملوّن — تدرّج Prism المتحرك */}
      <div className="ait-footer-top h-1 w-full" aria-hidden="true" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* الصف العلوي: العلامة + الروابط السريعة + التواصل */}
        <div className="grid gap-8 py-8 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr] lg:gap-10 lg:py-10">
          {/* العلامة */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              {s?.logoBase64 ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={s.logoBase64} alt={centerName} className="h-10 w-10 rounded-xl bg-white/10 object-contain p-1 ring-1 ring-white/15" />
              ) : (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 font-black text-white ring-1 ring-white/15">
                  {centerName.charAt(0)}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-[15px] font-extrabold text-white">{centerName}</p>
                <p className="text-[11px] font-medium text-white/60">{t("app.tagline")}</p>
              </div>
            </div>
            {/* الشبكات الاجتماعية — إن وُجدت */}
            {s?.social && (
              <div className="pt-1">
                <SocialLinks social={{ ...s.social, whatsapp: s.whatsapp }} size="h-9 w-9" />
              </div>
            )}
          </div>

          {/* روابط سريعة */}
          <nav aria-label={t("nav.more")} className="space-y-2.5">
            <p className="text-[13px] font-black text-white/90">{t("nav.more")}</p>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
              {quickLinks.map((l) => (
                <li key={l.view}>
                  {navigate ? (
                    <button
                      type="button"
                      onClick={() => navigate(l.view)}
                      className="group flex w-full items-center gap-2 rounded-lg px-1.5 py-1.5 text-start text-[13px] font-semibold text-white/65 transition-colors hover:text-white"
                    >
                      <l.icon className="h-3.5 w-3.5 shrink-0 text-white/40 transition-colors group-hover:text-white" />
                      <span className="truncate">{l.label}</span>
                    </button>
                  ) : (
                    <span className="flex items-center gap-2 px-1.5 py-1.5 text-[13px] font-semibold text-white/65">
                      <l.icon className="h-3.5 w-3.5 shrink-0 text-white/40" />
                      <span className="truncate">{l.label}</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* تواصل مباشر */}
          <div className="space-y-2.5">
            <p className="text-[13px] font-black text-white/90">{t("landing.contactUs")}</p>
            <div className="space-y-1.5 text-[13px] font-semibold text-white/65">
              {s?.phone && (
                <a href={`tel:${s.phone}`} className="flex items-center gap-2.5 transition-colors hover:text-white">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-white/40" />
                  <span dir="ltr">{s.phone}</span>
                </a>
              )}
              {s?.email && (
                <a href={`mailto:${s.email}`} className="flex items-center gap-2.5 transition-colors hover:text-white">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-white/40" />
                  <span dir="ltr" className="break-all">{s.email}</span>
                </a>
              )}
              {address && (
                <a
                  href={s?.mapsUrl?.trim() || `https://www.google.com/maps?q=${lat},${lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 transition-colors hover:text-white"
                >
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/40" />
                  <span className="leading-relaxed">{address}</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* الفاصل السفلي والحقوق — مساحة إضافية على الجوال لتفادي الأزرار العائمة */}
        <div className="flex flex-col items-center gap-1 border-t border-white/10 pb-16 pt-4 sm:flex-row sm:justify-between lg:pb-4">
          <p className="text-[11px] font-medium text-white/55">
            © {new Date().getFullYear()} {centerName} — {t("footer.rights")}
          </p>
          <p className="text-[10px] text-white/40">{t("footer.madeWith")}</p>
        </div>
      </div>
    </footer>
  );
}
