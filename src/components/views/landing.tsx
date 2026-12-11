"use client";
/**
 * الرئيسية v6 — إعادة تصميم كلية «Prism Aurora»:
 * هيرو مقسوم (نص + مدار شعار عائم) → شريط ثقة متحرك → عدادات حية
 * → لمحة من داخل المركز → لماذا مركز آيت تقرين؟ → خدماتنا → خطوات زمنية
 * → فريق الأخصائيين → تكوينات → دعوة ختامية → تواصل وموقع
 * ★ المنطق والوظائف وجلب البيانات كما هي تماماً — التغيير عرضي فقط
 */
import { useEffect, useState } from "react";
import { useApp, type DayHours } from "@/lib/app-context";
import MediaSlider from "@/components/media-slider";
import StatsBand from "@/components/stats-band";
import AdBanner from "@/components/ad-banner";
import { StarsRow } from "@/components/ratings-dialog";
import { pickTri, triName } from "@/components/tri-input";
import { CardsSkeleton } from "@/components/brand-skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  MapPin, Phone, Mail, Clock, ArrowLeft, ArrowRight, Sparkles, GraduationCap,
  ShieldCheck, Palette, BadgeCheck, CalendarClock, UserRoundPlus, CalendarCheck2, HeartHandshake, MessagesSquare, UserRound, Award, Stethoscope, Star,
} from "lucide-react";
import { gmapsEmbed, gmapsLink } from "@/components/map-picker";
import FullImage, { FullAvatar } from "@/components/full-image";
import type { Navigate } from "@/lib/nav";

type Service = {
  _id: string; title: string; titleFr?: string; titleEn?: string;
  description: string; descriptionFr?: string; descriptionEn?: string;
  icon: string; category: string; price: number; durationMin: number; coverBase64?: string;
};
type Course = {
  _id: string; title: string; titleFr?: string; titleEn?: string;
  description: string; descriptionFr?: string; descriptionEn?: string;
  category: string; trainerName: string; price: number; coverBase64?: string;
  capacity: number; enrolledCount?: number;
  sessions: { date: string; start: string; end: string; title: string }[];
};
type SpecSpecialty = { _id: string; ar: string; fr: string; en: string };
type Specialist = {
  _id: string; name: string;
  title: string; titleFr?: string; titleEn?: string;
  specialty: string; langs: string[];
  bio: string; bioFr?: string; bioEn?: string;
  yearsExperience: number;
  specialties: SpecSpecialty[];
  photoBase64: string;
  rating?: { avg: number; count: number };
};

const FEATURES = [
  { icon: MessagesSquare, t: "landing.feat1Title", d: "landing.feat1Desc" },
  { icon: Palette, t: "landing.feat2Title", d: "landing.feat2Desc" },
  { icon: GraduationCap, t: "landing.feat3Title", d: "landing.feat3Desc" },
  { icon: CalendarClock, t: "landing.feat4Title", d: "landing.feat4Desc" },
];

const STEPS = [
  { icon: UserRoundPlus, t: "landing.step1Title", d: "landing.step1Desc" },
  { icon: CalendarCheck2, t: "landing.step2Title", d: "landing.step2Desc" },
  { icon: HeartHandshake, t: "landing.step3Title", d: "landing.step3Desc" },
];

/** ترويسة قسم موحّدة — أيقونة بتدرّج + عنوان كبير + سطر تعريفي */
function SectionHead({
  icon: Icon, title, sub,
}: {
  icon: typeof Sparkles; title: string; sub?: string;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-3 text-center">
      <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(115deg,var(--primary),color-mix(in_oklab,var(--primary)_50%,oklch(0.62_0.21_340))_55%,color-mix(in_oklab,var(--primary)_35%,oklch(0.74_0.12_222)))] text-primary-foreground shadow-lg shadow-primary/25">
        <Icon className="h-6 w-6" />
        <span className="absolute -inset-1.5 -z-10 rounded-[1.1rem] bg-primary/15 blur-md" aria-hidden="true" />
      </span>
      <div className="space-y-1.5">
        <h2 className="text-2xl font-black sm:text-3xl">{title}</h2>
        {sub && <p className="leading-relaxed text-muted-foreground">{sub}</p>}
      </div>
    </div>
  );
}

export default function Landing({ navigate }: { navigate: Navigate }) {
  const { t, settings, lang } = useApp();
  const [services, setServices] = useState<Service[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [sr, cr, spr] = await Promise.all([fetch("/api/services"), fetch("/api/courses"), fetch("/api/specialists")]);
        const sj = await sr.json();
        const cj = await cr.json();
        const spj = await spr.json();
        setServices((sj.services || []).slice(0, 6));
        setCourses((cj.courses || []).slice(0, 3));
        setSpecialists(spj.specialists || []);
      } catch {}
      setLoading(false);
    })();
  }, []);

  const s = settings;
  const dir = lang === "ar" ? "rtl" : "ltr";
  const Arrow = dir === "rtl" ? ArrowLeft : ArrowRight;
  const lat = s?.lat || 36.7538;
  const lng = s?.lng || 3.0588;
  const heroSub = s ? pickTri(s as unknown as Record<string, unknown>, "aboutShort", lang) : "";
  const specTitle = (sp: Specialist) => pickTri(sp as unknown as Record<string, unknown>, "title", lang);
  const specBio = (sp: Specialist) => pickTri(sp as unknown as Record<string, unknown>, "bio", lang);
  const specName2 = (x: SpecSpecialty) => triName(x, lang);

  /* v3.5: أوقات العمل لكل يوم من الأسبوع — من الإعدادات الجديدة */
  const dayNames =
    lang === "ar"
      ? ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"]
      : lang === "fr"
        ? ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"]
        : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const dayHours = (s?.options?.dayHours || {}) as Record<string, DayHours>;
  const hoursOf = (d: number) => {
    const cur = dayHours[String(d)];
    if (cur?.closed) return null;
    return `${cur?.start || s?.options?.dayStart || "09:00"} — ${cur?.end || s?.options?.dayEnd || "17:00"}`;
  };

  /* شارات الثقة — تُستعمل في الهيرو والشريط المتحرك */
  const trustBadges = [
    { icon: BadgeCheck, label: t("landing.trust1") },
    { icon: ShieldCheck, label: t("landing.trust2") },
    { icon: Sparkles, label: t("landing.trust3") },
    { icon: Stethoscope, label: t("landing.orthoBadge") },
  ];

  return (
    <div className="space-y-12 pb-6 sm:space-y-16">
      {/* ── الشريط الإعلاني الدوّار ── */}
      <AdBanner navigate={navigate} />

      {/* ── الهيرو «Prism» — نص + مدار شعار عائم فوق شبكة نقطية وشفق دوّار ── */}
      <section className="ait-hero relative rounded-[2.25rem] px-5 pb-24 pt-12 sm:px-10 sm:pt-16 sm:pb-28">
        <div className="relative mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]">
          {/* النص */}
          <div className="space-y-6 text-center lg:text-start">
            <span className="ait-chip inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-bold text-primary">
              <Sparkles className="h-4 w-4" />
              {t("landing.heroBadge")}
            </span>
            <h1 className="text-[1.7rem] font-black leading-[1.5] sm:text-4xl sm:leading-[1.45] lg:text-[2.75rem] lg:leading-[1.4]">
              {t("landing.heroTitle").split(" ").slice(0, 2).join(" ")}{" "}
              <span className="ait-gradient-text">
                {t("landing.heroTitle").split(" ").slice(2).join(" ")}
              </span>
            </h1>
            <p className="mx-auto max-w-xl text-[15px] leading-loose text-muted-foreground sm:text-lg lg:mx-0">
              {heroSub || t("landing.heroSub")}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1 lg:justify-start">
              <Button size="lg" onClick={() => navigate("appointments")} className="h-12 rounded-full px-7 text-base shadow-lg shadow-primary/30">
                {t("landing.ctaBook")}
                <Arrow className="h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => navigate("courses")} className="h-12 rounded-full bg-background/70 px-7 text-base backdrop-blur">
                {t("landing.ctaCourses")}
              </Button>
            </div>
            {/* شارات الثقة */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs font-bold text-muted-foreground sm:text-[13px] lg:justify-start">
              {trustBadges.slice(0, 3).map((b, i) => (
                <span key={i} className="ait-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1.5">
                  <b.icon className="h-4 w-4 text-primary" /> {b.label}
                </span>
              ))}
            </div>
          </div>

          {/* المدار — شعار المركز بتاج زجاجي وأضواء عائمة */}
          <div className="relative mx-auto flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72" aria-hidden="true">
            <span className="ait-orb flex h-44 w-44 items-center justify-center overflow-hidden sm:h-52 sm:w-52">
              {s?.logoBase64 ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={s.logoBase64} alt="" className="h-32 w-32 object-contain p-2 sm:h-40 sm:w-40" />
              ) : (
                <Stethoscope className="h-16 w-16 text-primary" />
              )}
            </span>
            <span className="ait-float-chip top-2 start-0" style={{ animationDelay: "0.4s" }}>
              <BadgeCheck className="h-4 w-4 text-primary" />
              {t("landing.trust1")}
            </span>
            <span className="ait-float-chip bottom-6 end-0" style={{ animationDelay: "1.1s" }}>
              <Stethoscope className="h-4 w-4 text-primary" />
              {t("landing.orthoBadge")}
            </span>
            <span className="ait-float-chip top-[42%] -start-2 hidden sm:inline-flex" style={{ animationDelay: "1.8s" }}>
              <ShieldCheck className="h-4 w-4 text-primary" />
              {t("landing.trust2")}
            </span>
          </div>
        </div>

        {/* فاصل موجي أسفل الهيرو — انتقال ناعم نحو لون الصفحة */}
        <svg className="ait-wave absolute bottom-0 start-0 -z-0" viewBox="0 0 1440 84" preserveAspectRatio="none" aria-hidden="true">
          <path
            fill="oklch(0.56 0.2 338 / 0.10)"
            d="M0,44 C240,84 420,4 720,34 C1020,64 1200,14 1440,44 L1440,84 L0,84 Z"
          />
          <path
            fill="var(--background)"
            d="M0,64 C260,30 480,84 760,58 C1040,32 1240,74 1440,56 L1440,84 L0,84 Z"
          />
        </svg>
      </section>

      {/* ── شريط الثقة المتحرك — شارات تنساب دون توقف ── */}
      <section className="ait-marquee -mt-6 sm:-mt-8" aria-label={t("landing.heroBadge")}>
        <div className="ait-marquee-track py-1.5">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center gap-2.75 sm:gap-2.5" aria-hidden={copy === 1}>
              {trustBadges.map((b, i) => (
                <span key={i} className="flex items-center gap-2.5 whitespace-nowrap text-[13px] font-bold text-muted-foreground">
                  <b.icon className="h-4 w-4 shrink-0 text-primary" />
                  {b.label}
                  <Sparkles className="ms-7 h-3.5 w-3.5 shrink-0 text-primary/40" aria-hidden="true" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ── عدادات حية (تتحدث تلقائياً من قاعدة البيانات) ── */}
      <StatsBand />

      {/* ── لمحة من داخل المركز ── */}
      <MediaSlider />

      {/* ── لماذا مركز آيت تقرين؟ ── */}
      <section className="space-y-8">
        <SectionHead icon={Sparkles} title={t("landing.featuresTitle")} sub={t("landing.featuresSub")} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <Card key={i} className="ait-card group rounded-3xl">
              <CardContent className="space-y-3.5 p-5 text-center sm:text-start">
                <span className="mx-auto flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 via-fuchsia-500/10 to-cyan-400/20 text-primary shadow-sm ring-1 ring-primary/15 transition-all duration-300 group-hover:scale-110 group-hover:shadow-md group-hover:shadow-primary/25 sm:mx-0">
                  <f.icon className="h-6.5 w-6.5" />
                </span>
                <h3 className="text-[15px] font-black leading-snug">{t(f.t)}</h3>
                <p className="text-[13px] leading-relaxed text-muted-foreground">{t(f.d)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* ── الخدمات ── */}
      <section className="space-y-8">
        <div className="flex items-end justify-between gap-3">
          <SectionHead icon={Stethoscope} title={t("landing.ourServices")} sub={t("landing.ourServicesSub")} />
          <Button variant="ghost" onClick={() => navigate("services")} className="shrink-0 gap-1.5 rounded-full">
            {t("landing.viewAll")}
            <Arrow className="h-4 w-4" />
          </Button>
        </div>
        {loading ? (
          <CardsSkeleton />
        ) : services.length === 0 ? (
          <Card className="rounded-3xl border-dashed">
            <CardContent className="py-10 text-center text-muted-foreground">
              {t("landing.noServices")}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((v, i) => (
              <Card
                key={v._id}
                className="ait-card group cursor-pointer rounded-3xl"
                style={{ animationDelay: `${i * 60}ms` }}
                onClick={() => navigate("services")}
              >
                <CardContent className="flex items-start gap-4 p-5">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/12 via-fuchsia-500/10 to-cyan-400/15 text-2xl ring-1 ring-primary/12 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                    {v.icon || "✨"}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="flex items-center justify-between gap-2 text-base font-bold leading-snug">
                      <span>{pickTri(v as unknown as Record<string, unknown>, "title", lang)}</span>
                      <Arrow className="h-4 w-4 shrink-0 text-primary opacity-0 transition-all duration-300 group-hover:opacity-100" aria-hidden="true" />
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground break-words whitespace-pre-line">
                      {pickTri(v as unknown as Record<string, unknown>, "description", lang)}
                    </p>
                    <div className="flex items-center gap-2 pt-0.5">
                      {v.price > 0 && (
                        <p className="text-sm font-black text-primary">
                          {v.price.toLocaleString(lang === "ar" ? "ar-DZ" : "fr-DZ")} {lang === "ar" ? "دج" : "DA"}
                        </p>
                      )}
                      {v.durationMin > 0 && <span className="text-xs text-muted-foreground">· {v.durationMin} min</span>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* ── كيف تبدأ — خط زمني متصل ── */}
      <section className="space-y-8">
        <SectionHead icon={CalendarCheck2} title={t("landing.stepsTitle")} sub={t("landing.stepsSub")} />
        <div className="grid gap-4 sm:grid-cols-3 sm:gap-3">
          {STEPS.map((st, i) => (
            <div
              key={i}
              className={`relative space-y-3 overflow-visible rounded-3xl border bg-card p-5 pt-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${i < STEPS.length - 1 ? "ait-step-line" : ""}`}
            >
              <span className="absolute z-10 -top-3.5 start-1/2 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-2xl bg-[linear-gradient(115deg,var(--primary),color-mix(in_oklab,var(--primary)_50%,oklch(0.62_0.21_340))_60%,color-mix(in_oklab,var(--primary)_35%,oklch(0.74_0.12_222)))] text-base font-black text-primary-foreground shadow-lg shadow-primary/30 rtl:translate-x-1/2">
                {i + 1}
              </span>
              <span className="mx-auto mt-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/20">
                <st.icon className="h-6 w-6" />
              </span>
              <h3 className="font-black">{t(st.t)}</h3>
              <p className="text-[13px] leading-relaxed text-muted-foreground">{t(st.d)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── فريق الأخصائيين — التخصصات + التقييم + الخبرة ── */}
      {specialists.length > 0 && (
        <section className="space-y-8">
          <div className="flex items-end justify-between gap-3">
            <SectionHead icon={Award} title={t("landing.teamTitle")} sub={t("landing.teamSub")} />
            <Button variant="ghost" onClick={() => navigate("specialists")} className="shrink-0 gap-1.5 rounded-full">
              {t("landing.viewAll")}
              <Arrow className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {specialists.slice(0, 6).map((sp) => (
              <Card key={sp._id} className="ait-card overflow-hidden rounded-3xl">
                <CardContent className="flex flex-col items-center gap-3 p-5 text-center">
                  {/* صورة الفريق — حلقة تدرّج prism حول الصورة */}
                  <span className="rounded-full bg-[conic-gradient(from_120deg,var(--primary),oklch(0.62_0.21_340),oklch(0.74_0.12_222),var(--primary))] p-[3px] shadow-md shadow-primary/20 transition-transform duration-300 group-hover:scale-[1.03]">
                    <span className="flex h-27 w-27 items-center justify-center overflow-hidden rounded-full bg-background sm:h-31 sm:w-31">
                      {sp.photoBase64 ? (
                        <FullAvatar src={sp.photoBase64} alt={sp.name} className="h-26 w-26 sm:h-30 sm:w-30" imgClassName="p-1" />
                      ) : (
                        <UserRound className="h-14 w-14 text-primary" />
                      )}
                    </span>
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="font-black">{sp.name}</h3>
                    {specTitle(sp) && <p className="text-[13px] font-bold text-primary">{specTitle(sp)}</p>}
                    {/* التخصصات المرتبطة */}
                    {sp.specialties?.length > 0 ? (
                      <div className="flex flex-wrap justify-center gap-1">
                        {sp.specialties.slice(0, 3).map((x) => (
                          <Badge key={x._id} variant="outline" className="border-primary/25 bg-primary/8 px-2 py-0.5 text-[10.5px] font-semibold text-primary">
                            <Stethoscope className="h-2.5 w-2.5" />
                            {specName2(x)}
                          </Badge>
                        ))}
                      </div>
                    ) : null}
                    {/* التقييم + سنوات الخبرة */}
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
                      {(sp.rating?.count || 0) > 0 && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-black text-amber-600 dark:text-amber-400">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          <span dir="ltr">{sp.rating!.avg.toFixed(1)}</span>
                          <span className="font-normal opacity-70">({sp.rating!.count})</span>
                        </span>
                      )}
                      {(sp.yearsExperience || 0) > 0 && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
                          <Award className="h-3 w-3" />
                          {sp.yearsExperience}+ {t("spec.years")}
                        </span>
                      )}
                    </div>
                    {specBio(sp) && <p className="text-xs leading-relaxed text-muted-foreground break-words whitespace-normal">{specBio(sp)}</p>}
                  </div>
                  {/* ★ الحجز المباشر من البطاقة — يفتح نافذة الحجز والأخصائي محدد مسبقاً */}
                  <Button variant="outline" size="sm" onClick={() => navigate("appointments", `spec:${sp._id}`)} className="mt-auto gap-1.5 rounded-full">
                    <CalendarCheck2 className="h-4 w-4" />
                    {t("landing.teamBook")}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* ── التكوينات ── */}
      <section className="space-y-8">
        <div className="flex items-end justify-between gap-3">
          <SectionHead icon={GraduationCap} title={t("landing.ourCourses")} sub={t("landing.ourCoursesSub")} />
          <Button variant="ghost" onClick={() => navigate("courses")} className="shrink-0 gap-1.5 rounded-full">
            {t("landing.viewAll")}
            <Arrow className="h-4 w-4" />
          </Button>
        </div>
        {loading ? (
          <CardsSkeleton />
        ) : courses.length === 0 ? (
          <Card className="rounded-3xl border-dashed">
            <CardContent className="py-10 text-center text-muted-foreground">
              {t("landing.noCourses")}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => (
              <Card
                key={c._id}
                className="ait-card group cursor-pointer overflow-hidden rounded-3xl"
                onClick={() => navigate("courses")}
              >
                <div className="relative h-36 overflow-hidden">
                  {c.coverBase64 ? (
                    <FullImage src={c.coverBase64} alt={c.title} className="h-36 w-full" />
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/15 via-fuchsia-500/10 to-cyan-400/15 text-4xl">🎓</span>
                  )}
                  {/* ستارة تدرّج سفلية + وسم الجلسات */}
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent" aria-hidden="true" />
                  {c.sessions?.length > 0 && (
                    <span className="absolute bottom-2.5 start-3 inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                      <CalendarCheck2 className="h-3 w-3" />
                      {c.sessions.length} {t("landing.sessions")}
                    </span>
                  )}
                </div>
                <CardContent className="space-y-1.5 p-5">
                  <h3 className="font-bold leading-snug">{pickTri(c as unknown as Record<string, unknown>, "title", lang)}</h3>
                  <p className="text-sm text-muted-foreground break-words whitespace-pre-line">
                    {pickTri(c as unknown as Record<string, unknown>, "description", lang)}
                  </p>
                  <div className="flex items-center gap-3 pt-1 text-xs text-muted-foreground">
                    {c.trainerName && <span className="font-semibold text-primary">{c.trainerName}</span>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* ── دعوة للحجز — عمق Prism ── */}
      <section className="ait-cta-band relative overflow-hidden rounded-[2.25rem] px-6 py-12 text-center sm:py-14">
        <div className="relative mx-auto max-w-xl space-y-4">
          <span className="mx-auto flex h-13 w-13 items-center justify-center rounded-2xl bg-white/12 text-white ring-1 ring-white/25 backdrop-blur">
            <CalendarCheck2 className="h-6.5 w-6.5" />
          </span>
          <h2 className="text-xl font-black leading-relaxed sm:text-3xl">{t("landing.ctaBandTitle")}</h2>
          <p className="text-sm leading-loose opacity-90 sm:text-base">{t("landing.ctaBandSub")}</p>
          <Button size="lg" variant="secondary" onClick={() => navigate("appointments")}
            className="ait-cta-btn h-12 rounded-full bg-background px-8 text-base text-foreground shadow-xl hover:bg-background/90">
            {t("landing.ctaBandBtn")}
            <Arrow className="h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* ── تواصل وموقع (Google Maps) ── */}
      <section className="grid gap-4 md:grid-cols-2">
        <Card className="rounded-3xl">
          <CardContent className="space-y-4 p-6">
            <h3 className="flex items-center gap-2 text-lg font-black">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-cyan-400/20 text-primary ring-1 ring-primary/15">
                <Phone className="h-4.5 w-4.5" />
              </span>
              {t("landing.contactUs")}
            </h3>
            <div className="space-y-3 text-sm">
              {s?.phone && (
                <a href={`tel:${s.phone}`} className="group flex items-center gap-3 transition-colors hover:text-primary">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform group-hover:scale-110">
                    <Phone className="h-4 w-4" />
                  </span>
                  <span dir="ltr" className="font-semibold">{s.phone}</span>
                </a>
              )}
              {s?.email && (
                <a href={`mailto:${s.email}`} className="group flex items-center gap-3 transition-colors hover:text-primary">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform group-hover:scale-110">
                    <Mail className="h-4 w-4" />
                  </span>
                  <span dir="ltr" className="break-all font-semibold">{s.email}</span>
                </a>
              )}
              {s?.address && (
                <a
                  href={s?.mapsUrl?.trim() || gmapsLink(lat, lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3 text-muted-foreground transition-colors hover:text-primary"
                  title={t("landing.openMap")}
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform group-hover:scale-110">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <span className="leading-relaxed underline decoration-primary/30 underline-offset-4 group-hover:decoration-primary">{pickTri(s as unknown as Record<string, unknown>, "address", lang)}</span>
                </a>
              )}
              {s?.options && (
                <p className="flex items-start gap-3 text-muted-foreground">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Clock className="h-4 w-4" />
                  </span>
                  <span>
                    {/* ذكر اليوم الحالي قبل المواقيت — مثال: الإثنين 09:00 — 18:00 */}
                    <span className="font-bold text-foreground">{dayNames[new Date().getDay()]}</span>
                    {hoursOf(new Date().getDay()) ? (
                      <>
                        {" — "}
                        <span dir="ltr" className="tabular-nums">{hoursOf(new Date().getDay())}</span>
                      </>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400"> — {t("contact.closed")}</span>
                    )}
                    <span className="mt-0.5 block text-[11px] leading-relaxed">{t("landing.hoursToday")}</span>
                  </span>
                </p>
              )}
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden rounded-3xl p-0">
          <a
            href={s?.mapsUrl?.trim() || gmapsLink(lat, lng)}
            target="_blank"
            rel="noopener noreferrer"
            className="group/map relative block h-full min-h-56"
          >
            <iframe
              title="Google Maps"
              src={gmapsEmbed(lat, lng, lang)}
              className="h-full min-h-56 w-full border-0 pointer-events-none"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <span className="absolute bottom-3 end-3 flex items-center gap-1 rounded-full bg-background/95 px-3 py-1.5 text-xs font-bold text-primary shadow transition-transform group-hover/map:scale-105">
              <MapPin className="h-3.5 w-3.5" />
              {t("landing.openMap")}
            </span>
          </a>
        </Card>
      </section>
    </div>
  );
}
