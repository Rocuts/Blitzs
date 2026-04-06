"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { motion, useInView, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/components/providers";
import { USER_ROLES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  fadeUp,
  fadeDown,
  fadeIn,
  scaleIn,
  slideInLeft,
  slideInRight,
  stagger,
  staggerHero,
  staggerGrid,
  lineDraw,
  lineDrawVertical,
  stepNumberPulse,
  easeOut,
  easeInOut,
  spring,
  springGentle,
  buttonMotion,
  cardMotion,
  ambientGlow,
  scrollIndicator,
  pageReveal,
  modalBackdrop,
  modalContent,
  useCountUp,
  useScrollFade,
  useParallax,
  useSectionInView,
  useMultiLayerParallax,
  useElementParallax,
  floatingCard,
  sectionReveal,
  useScrollLinkedLine,
} from "@/lib/landing-motion";
import { RevealText } from "@/components/landing";
import type { UserRole } from "@/types";
import {
  Bank,
  Wallet,
  TrendUp,
  UsersThree,
  ShieldCheck,
  ArrowRight,
  X,
  Check,
  LinkSimple,
  Brain,
  FileArrowUp,
  Scales,
  CoinVertical,
  LockKey,
  Fingerprint,
  ChartLineUp,
  FileText,
  CloudCheck,
  GearSix,
  Database,
} from "@phosphor-icons/react";

/* ─── Animated section wrapper ─── */
function AnimatedSection({
  children,
  className,
  variant = stagger,
}: {
  children: React.ReactNode;
  className?: string;
  variant?: typeof stagger;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.section
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={variant}
      className={className}
    >
      {children}
    </motion.section>
  );
}

/* ─── Counter stat component ─── */
function CounterStat({
  target,
  prefix,
  suffix,
  label,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  label: string;
}) {
  const { ref, display, isInView } = useCountUp(target, { prefix, suffix });

  return (
    <div>
      <div
        ref={ref as React.RefObject<HTMLDivElement>}
        className="text-[2rem] lg:text-[2.5rem] font-display font-semibold tracking-[-0.02em] mb-2"
        style={{ color: "#FAFAF5" }}
      >
        {display}
      </div>
      <motion.div
        variants={fadeIn}
        className="text-[10px] tracking-[0.2em] uppercase font-body font-medium"
        style={{ color: "#5C5C58" }}
      >
        {label}
      </motion.div>
    </div>
  );
}

/* ─── Color tokens ─── */
const dark = {
  bg: "#09090B",
  text: "#FAFAF5",
  textSecondary: "#A8A8A0",
  textMuted: "#5C5C58",
  border: "rgba(255,255,255,0.06)",
  cardBg: "#111113",
  cardHover: "#161619",
};

const light = {
  bg: "#FAF9F6",
  text: "#1A1A1F",
  textSecondary: "#5A5A55",
  textMuted: "#9A9A92",
  border: "rgba(0,0,0,0.06)",
  cardBg: "#FFFFFF",
  cardHover: "#F5F3EE",
};

const gold = {
  primary: "#B89B60",
  hover: "#C9AC71",
  muted: "#9A8250",
  wash: "rgba(184,155,96,0.06)",
  border: "rgba(184,155,96,0.2)",
  borderHover: "rgba(184,155,96,0.4)",
};

/* ─── Page ─── */
export default function LandingPage() {
  const router = useRouter();
  const t = useTranslations("landing");
  const tAuth = useTranslations("auth");
  const tRoles = useTranslations("roles");
  const tLang = useTranslations("language");
  const { locale, toggleLocale } = useLanguage();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Hero scroll-linked fade
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 500], [1, 0]);
  const heroY = useTransform(scrollY, [0, 500], [0, 80]);

  // Parallax for ambient glow
  const glowY = useParallax(0.12);

  // Second ambient glow (emerald, opposite side)
  const glowY2 = useParallax(0.08);

  // Multi-layer parallax for depth
  const { layer1Y, layer2Y } = useMultiLayerParallax();

  // Element parallax for pillar cards (different rates for depth)
  const pillar0Parallax = useElementParallax(0.02);
  const pillar1Parallax = useElementParallax(0.04);
  const pillar2Parallax = useElementParallax(0.06);
  const pillarParallaxRefs = [pillar0Parallax, pillar1Parallax, pillar2Parallax];

  // Scroll-linked connecting line for workflow section
  const scrollLine = useScrollLinkedLine();

  // Element parallax for workflow steps
  const step0Parallax = useElementParallax(0.015);
  const step1Parallax = useElementParallax(0.025);
  const step2Parallax = useElementParallax(0.035);
  const step3Parallax = useElementParallax(0.045);
  const stepParallaxRefs = [step0Parallax, step1Parallax, step2Parallax, step3Parallax];

  // Trust section asymmetric parallax
  const trustLeftParallax = useElementParallax(0.03);
  const trustRightParallax = useElementParallax(0.06);

  // Standards section floating parallax
  const std0Parallax = useElementParallax(0.02);
  const std1Parallax = useElementParallax(0.04);
  const std2Parallax = useElementParallax(0.03);
  const std3Parallax = useElementParallax(0.05);
  const stdParallaxRefs = [std0Parallax, std1Parallax, std2Parallax, std3Parallax];

  // CTA ambient glow parallax
  const ctaGlowY = useParallax(0.1);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleContinue = (action: "login" | "register") => {
    if (!selectedRole) return;
    router.push(action === "login" ? `/login?role=${selectedRole}` : `/register?role=${selectedRole}`);
  };

  const roleIcons: Record<string, React.ReactNode> = {
    investor: <Wallet size={20} weight="duotone" />,
    asset_manager: <TrendUp size={20} weight="duotone" />,
    committee: <UsersThree size={20} weight="duotone" />,
    auditor: <ShieldCheck size={20} weight="duotone" />,
  };

  return (
    <motion.div
      variants={pageReveal}
      initial="hidden"
      animate="visible"
      className="min-h-screen overflow-x-hidden"
    >
      {/* ================================================================
          NAVIGATION
          ================================================================ */}
      <motion.nav
        variants={fadeDown}
        initial="hidden"
        animate="visible"
        className={cn(
          "fixed top-0 left-0 right-0 z-50 px-6 lg:px-12 transition-all duration-500",
          scrolled
            ? "bg-[#09090B]/80 backdrop-blur-xl border-b border-white/[0.06] shadow-[0_1px_24px_rgba(0,0,0,0.5)]"
            : "bg-transparent"
        )}
      >
        <div
          className={cn(
            "mx-auto max-w-7xl flex items-center justify-between h-20 transition-colors duration-500",
            !scrolled && "border-b border-white/[0.06]"
          )}
        >
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border border-[#B89B60]/40 flex items-center justify-center">
              <Bank size={18} weight="duotone" className="text-[#B89B60]" />
            </div>
            <span className="font-display text-lg tracking-[0.2em] font-semibold text-[#FAFAF5]">
              BLITZS
            </span>
          </div>

          {/* Nav Actions */}
          <div className="flex items-center gap-5">
            <button
              onClick={toggleLocale}
              className="text-[11px] tracking-[0.2em] uppercase text-[#5C5C58] hover:text-[#A8A8A0] transition-colors duration-300 link-underline"
              aria-label={tLang("toggle")}
            >
              {locale === "en" ? "ES" : "EN"}
            </button>
            <div className="w-px h-4 bg-white/[0.08]" />
            <button
              onClick={() => setShowRoleModal(true)}
              className="text-[13px] tracking-wide text-[#A8A8A0] hover:text-[#FAFAF5] transition-colors duration-300 link-underline"
            >
              {tAuth("signIn")}
            </button>
            <motion.button
              {...buttonMotion}
              onClick={() => setShowRoleModal(true)}
              className="px-6 py-2.5 text-[13px] font-medium tracking-wide bg-[#B89B60] text-[#09090B] hover:bg-[#C9AC71] transition-colors duration-300"
            >
              {t("ctaGetStarted")}
            </motion.button>
          </div>
        </div>
      </motion.nav>

      {/* ================================================================
          HERO — Dark
          ================================================================ */}
      <section
        className="relative min-h-screen flex items-center pt-20"
        style={{ background: dark.bg }}
      >
        {/* Noise texture overlay */}
        <div
          className="absolute inset-0 pointer-events-none z-[1]"
          style={{
            backgroundImage: "var(--noise-pattern)",
            opacity: 0.03,
          }}
          aria-hidden="true"
        />

        {/* Ambient glow with parallax + pulse */}
        <motion.div
          style={{ y: glowY }}
          animate={ambientGlow.animate}
          transition={ambientGlow.transition}
          className="absolute top-1/4 left-1/3 w-[700px] h-[500px] bg-[#B89B60] rounded-full blur-[150px] pointer-events-none"
        />

        {/* Second ambient glow — emerald, opposite side */}
        <motion.div
          style={{ y: glowY2 }}
          animate={{
            opacity: [0.015, 0.03, 0.015],
            scale: [1, 1.06, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut" as const,
          }}
          className="absolute bottom-1/4 right-1/4 w-[500px] h-[400px] bg-emerald-500 rounded-full blur-[180px] pointer-events-none"
        />

        {/* Scroll-linked fade wrapper for hero content */}
        <motion.div
          style={{ opacity: heroOpacity, y: heroY }}
          className="relative mx-auto max-w-7xl px-6 lg:px-12 w-full py-28 lg:py-36"
        >
          <motion.div
            variants={staggerHero}
            initial="hidden"
            animate="visible"
            className="max-w-4xl"
          >
            {/* Overline */}
            <motion.p
              variants={fadeUp}
              className="text-[11px] tracking-[0.35em] uppercase font-body font-medium mb-10"
              style={{ color: gold.primary }}
            >
              {t("heroTagline")}
            </motion.p>

            {/* Headline */}
            <RevealText
              text={t("heroTitle")}
              as="h1"
              className="font-display text-[3rem] sm:text-[3.8rem] lg:text-[5.2rem] leading-[1] font-semibold tracking-[-0.04em] mb-4"
              style={{ color: dark.text }}
              staggerDelay={0.04}
            />
            <RevealText
              text={t("heroHighlight")}
              as="h1"
              className="font-display text-[3rem] sm:text-[3.8rem] lg:text-[5.2rem] leading-[1] font-semibold tracking-[-0.04em] mb-10 gradient-text-gold"
              staggerDelay={0.04}
              delay={0.3}
            />

            {/* Subtitle */}
            <motion.p
              variants={fadeUp}
              className="text-[17px] lg:text-[19px] leading-[1.7] max-w-2xl mb-14 font-body font-light"
              style={{ color: dark.textSecondary }}
            >
              {t("heroSubtitle")}
            </motion.p>

            {/* CTAs */}
            <motion.div
              variants={fadeUp}
              className="flex flex-col sm:flex-row gap-4 mb-24"
            >
              <motion.button
                {...buttonMotion}
                onClick={() => setShowRoleModal(true)}
                className="btn-shimmer px-9 py-4 text-[13px] font-medium tracking-[0.06em] uppercase bg-[#B89B60] text-[#09090B] hover:bg-[#C9AC71] transition-all duration-300 group"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {t("ctaGetStarted")}
                  <ArrowRight size={15} weight="bold" className="transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </motion.button>
              <motion.button
                {...buttonMotion}
                onClick={() => setShowRoleModal(true)}
                className="px-9 py-4 text-[13px] font-medium tracking-[0.06em] uppercase border border-white/[0.12] text-[#A8A8A0] hover:text-[#FAFAF5] hover:border-white/[0.24] transition-all duration-300"
              >
                {t("ctaSignIn")}
              </motion.button>
            </motion.div>

            {/* Stats with counter animation */}
            <motion.div
              variants={fadeUp}
              className="flex flex-col sm:flex-row gap-10 sm:gap-20"
            >
              <CounterStat target={500} prefix="$" suffix="M+" label={t("stat1Label")} />
              <CounterStat target={4} suffix="" label={t("stat2Label")} />
              <CounterStat target={100} suffix="%" label={t("stat3Label")} />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 1 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={scrollIndicator.animate}
            transition={scrollIndicator.transition}
            className="w-px h-10 bg-gradient-to-b from-transparent via-[#B89B60]/30 to-transparent"
          />
        </motion.div>
      </section>

      {/* ================================================================
          PILLARS — Light / Ivory
          ================================================================ */}
      <section style={{ background: light.bg }} className="relative -mt-8 rounded-t-[2rem] z-10">
        <AnimatedSection className="mx-auto max-w-7xl px-6 lg:px-12 py-28 lg:py-36" variant={sectionReveal}>
          <div className="mb-20 lg:mb-24">
            <motion.p
              variants={fadeUp}
              className="text-[11px] tracking-[0.35em] uppercase font-body font-medium mb-5"
              style={{ color: gold.muted }}
            >
              {t("pillarsTitle")}
            </motion.p>
            <RevealText
              text={t("pillarsSubtitle")}
              as="h2"
              className="font-display text-[1.85rem] lg:text-[2.5rem] font-semibold leading-[1.15] tracking-[-0.03em] max-w-lg"
              style={{ color: light.text }}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[
              { icon: <LinkSimple size={28} weight="duotone" />, title: t("pillar1Title"), desc: t("pillar1Desc"), num: "01" },
              { icon: <Brain size={28} weight="duotone" />, title: t("pillar2Title"), desc: t("pillar2Desc"), num: "02" },
              { icon: <ShieldCheck size={28} weight="duotone" />, title: t("pillar3Title"), desc: t("pillar3Desc"), num: "03" },
            ].map((pillar, i) => (
              <motion.div
                key={i}
                ref={pillarParallaxRefs[i].ref}
                style={{ y: pillarParallaxRefs[i].y, rotate: pillarParallaxRefs[i].rotate }}
              >
                <motion.div
                  variants={floatingCard}
                  {...cardMotion}
                  className="p-8 lg:p-10 border group card-gold-hover"
                  style={{
                    background: light.cardBg,
                    borderColor: light.border,
                  }}
                >
                  <div className="flex items-start justify-between mb-10">
                    <span
                      className="transition-colors duration-500 group-hover:text-[#B89B60]"
                      style={{ color: `${gold.primary}88` }}
                    >
                      {pillar.icon}
                    </span>
                    <span
                      className="text-[11px] font-body tracking-[0.15em] font-medium"
                      style={{ color: light.textMuted }}
                    >
                      {pillar.num}
                    </span>
                  </div>
                  <h3
                    className="text-[1.05rem] font-display font-semibold mb-3 tracking-[-0.01em]"
                    style={{ color: light.text }}
                  >
                    {pillar.title}
                  </h3>
                  <p
                    className="text-[14px] leading-[1.7] font-body"
                    style={{ color: light.textSecondary }}
                  >
                    {pillar.desc}
                  </p>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* ================================================================
          HOW IT WORKS — Dark (elevated)
          ================================================================ */}
      <section style={{ background: "#0F0F11" }} className="relative -mt-8 rounded-t-[2rem] z-10">
        {/* Ambient glow */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#B89B60]/[0.02] rounded-full blur-[200px] pointer-events-none" aria-hidden="true" />

        <AnimatedSection className="relative mx-auto max-w-7xl px-6 lg:px-12 py-28 lg:py-40">
          {/* Section header */}
          <div className="text-center mb-16 lg:mb-20">
            <motion.p
              variants={fadeUp}
              className="text-[11px] tracking-[0.35em] uppercase font-body font-medium mb-5"
              style={{ color: gold.primary }}
            >
              {t("workflowTitle")}
            </motion.p>
            <RevealText
              text={t("workflowSubtitle")}
              as="h2"
              className="font-display text-[1.85rem] lg:text-[2.8rem] font-semibold leading-[1.1] tracking-[-0.03em] max-w-2xl mx-auto"
              style={{ color: dark.text }}
            />
          </div>

          {/* Workflow steps */}
          <div className="relative" ref={scrollLine.ref}>
            {/* Connecting line (desktop) — scroll-linked */}
            <motion.div
              style={{ scaleX: scrollLine.scaleX, transformOrigin: "left" }}
              className="hidden lg:block absolute top-[40px] left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-[#B89B60]/30 to-transparent"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 lg:gap-6">
              {[
                { num: "01", icon: <FileArrowUp size={20} weight="duotone" />, title: t("step1Title"), desc: t("step1Desc") },
                { num: "02", icon: <Brain size={20} weight="duotone" />, title: t("step2Title"), desc: t("step2Desc") },
                { num: "03", icon: <Scales size={20} weight="duotone" />, title: t("step3Title"), desc: t("step3Desc") },
                { num: "04", icon: <CoinVertical size={20} weight="duotone" />, title: t("step4Title"), desc: t("step4Desc") },
              ].map((step, i) => (
                <motion.div
                  key={i}
                  ref={stepParallaxRefs[i].ref}
                  style={{ y: stepParallaxRefs[i].y }}
                  variants={fadeUp}
                  className="flex flex-col items-center text-center"
                >
                  {/* Step number */}
                  <motion.div
                    variants={stepNumberPulse}
                    className="w-20 h-20 border border-[#B89B60]/30 flex items-center justify-center mb-6 relative z-10"
                    style={{ background: "#0F0F11" }}
                  >
                    <span className="font-display text-lg font-semibold" style={{ color: gold.primary }}>
                      {step.num}
                    </span>
                  </motion.div>

                  {/* Step title */}
                  <h3
                    className="text-[1.05rem] font-display font-semibold mb-3 tracking-[-0.01em]"
                    style={{ color: dark.text }}
                  >
                    {step.title}
                  </h3>

                  {/* Step description */}
                  <p
                    className="text-[14px] leading-[1.7] font-body max-w-[260px]"
                    style={{ color: dark.textSecondary }}
                  >
                    {step.desc}
                  </p>

                  {/* Step icon */}
                  <span
                    className="mt-5"
                    style={{ color: `${dark.textMuted}88` }}
                    aria-hidden="true"
                  >
                    {step.icon}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </AnimatedSection>
      </section>

      {/* ================================================================
          ROLES — Dark
          ================================================================ */}
      <section style={{ background: dark.bg }} className="relative -mt-8 rounded-t-[2rem] z-10">
        <AnimatedSection className="mx-auto max-w-7xl px-6 lg:px-12 py-28 lg:py-36" variant={staggerGrid}>
          <div className="mb-20 lg:mb-24">
            <motion.p
              variants={fadeUp}
              className="text-[11px] tracking-[0.35em] uppercase font-body font-medium mb-5"
              style={{ color: gold.primary }}
            >
              {t("rolesTitle")}
            </motion.p>
            <RevealText
              text={t("rolesSubtitle")}
              as="h2"
              className="font-display text-[1.85rem] lg:text-[2.5rem] font-semibold leading-[1.15] tracking-[-0.03em] max-w-lg"
              style={{ color: dark.text }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/[0.04] border border-white/[0.04]">
            {USER_ROLES.map((role, i) => (
              <motion.div
                key={role.value}
                variants={fadeUp}
                style={{ y: i < 2 ? layer1Y : layer2Y, background: dark.bg }}
                whileHover={{ backgroundColor: dark.cardBg }}
                className="p-8 lg:p-10 group cursor-pointer transition-colors duration-500"
                onClick={() => {
                  setSelectedRole(role.value as UserRole);
                  setShowRoleModal(true);
                }}
              >
                <div className="flex items-start justify-between mb-8">
                  <div
                    className="w-11 h-11 border flex items-center justify-center transition-colors duration-500 group-hover:border-[#B89B60]/30"
                    style={{ borderColor: `${gold.primary}22` }}
                  >
                    <span
                      className="transition-colors duration-500 group-hover:text-[#B89B60]"
                      style={{ color: dark.textMuted }}
                    >
                      {roleIcons[role.value]}
                    </span>
                  </div>
                  <motion.span
                    className="text-[#A8A8A0]"
                    initial={{ opacity: 0, x: -4 }}
                    whileHover={{ opacity: 0.4, x: 0 }}
                    transition={{ duration: 0.3, ease: [...easeOut] }}
                  >
                    <ArrowRight size={18} weight="bold" />
                  </motion.span>
                </div>
                <h3
                  className="text-[1.05rem] font-display font-semibold mb-2 tracking-[-0.01em]"
                  style={{ color: dark.text }}
                >
                  {tRoles(role.value === "asset_manager" ? "assetManager" : role.value)}
                </h3>
                <p
                  className="text-[14px] leading-[1.7] font-body"
                  style={{ color: dark.textSecondary }}
                >
                  {tRoles(`${role.value === "asset_manager" ? "assetManager" : role.value}Desc`)}
                </p>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* ================================================================
          TRUST — Light / Ivory
          ================================================================ */}
      <section style={{ background: light.bg }} className="relative -mt-8 rounded-t-[2rem] z-10">
        <AnimatedSection className="mx-auto max-w-7xl px-6 lg:px-12 py-28 lg:py-36">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
            {/* Left — text */}
            <motion.div
              ref={trustLeftParallax.ref}
              style={{ y: trustLeftParallax.y }}
            >
              <motion.p
                variants={slideInLeft}
                className="text-[11px] tracking-[0.35em] uppercase font-body font-medium mb-5"
                style={{ color: gold.muted }}
              >
                {t("trustTitle")}
              </motion.p>
              <RevealText
                text={t("trustSubtitle")}
                as="h2"
                className="font-display text-[1.85rem] lg:text-[2.5rem] font-semibold leading-[1.15] tracking-[-0.03em] mb-6"
                style={{ color: light.text }}
              />
              <motion.div
                variants={lineDraw}
                className="w-12 h-px"
                style={{ background: gold.border }}
              />
            </motion.div>

            {/* Right — trust items */}
            <motion.div
              ref={trustRightParallax.ref}
              style={{ y: trustRightParallax.y }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-8 lg:gap-10"
            >
              {[
                { icon: <ShieldCheck size={18} weight="duotone" />, text: t("trust1") },
                { icon: <LockKey size={18} weight="duotone" />, text: t("trust2") },
                { icon: <Fingerprint size={18} weight="duotone" />, text: t("trust3") },
                { icon: <ChartLineUp size={18} weight="duotone" />, text: t("trust4") },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  variants={fadeUp}
                  className="flex items-start gap-4"
                >
                  <motion.div
                    variants={scaleIn}
                    className="w-10 h-10 border flex items-center justify-center flex-shrink-0"
                    style={{ borderColor: light.border }}
                  >
                    <span
                      style={{ color: `${gold.primary}88` }}
                    >
                      {item.icon}
                    </span>
                  </motion.div>
                  <span
                    className="text-[14px] leading-[1.6] font-body pt-2.5"
                    style={{ color: light.textSecondary }}
                  >
                    {item.text}
                  </span>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </AnimatedSection>
      </section>

      {/* ================================================================
          INSTITUTIONAL STANDARDS — Dark
          ================================================================ */}
      <section style={{ background: dark.bg }} className="relative -mt-8 rounded-t-[2rem] z-10">
        {/* Ambient glow */}
        <div className="absolute right-[-200px] top-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#B89B60]/[0.02] rounded-full blur-[180px] pointer-events-none" aria-hidden="true" />

        {/* Top divider */}
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 1, ease: [...easeInOut] }}
            className="h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent"
            aria-hidden="true"
          />
        </div>

        <AnimatedSection className="relative mx-auto max-w-7xl px-6 lg:px-12 py-28 lg:py-40">
          {/* Section header */}
          <div className="text-center mb-16 lg:mb-20">
            <motion.p
              variants={fadeUp}
              className="text-[11px] tracking-[0.35em] uppercase font-body font-medium mb-5"
              style={{ color: gold.primary }}
            >
              {t("standardsTitle")}
            </motion.p>
            <RevealText
              text={t("standardsSubtitle")}
              as="h2"
              className="font-display text-[1.85rem] lg:text-[2.5rem] font-semibold leading-[1.15] tracking-[-0.03em] max-w-xl mx-auto"
              style={{ color: dark.text }}
            />
          </div>

          {/* Standards grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { icon: <FileText size={20} weight="duotone" />, title: t("standard1Title"), desc: t("standard1Desc") },
              { icon: <CloudCheck size={20} weight="duotone" />, title: t("standard2Title"), desc: t("standard2Desc") },
              { icon: <GearSix size={20} weight="duotone" />, title: t("standard3Title"), desc: t("standard3Desc") },
              { icon: <Database size={20} weight="duotone" />, title: t("standard4Title"), desc: t("standard4Desc") },
            ].map((item, i) => (
              <motion.div
                key={i}
                ref={stdParallaxRefs[i].ref}
                style={{ y: stdParallaxRefs[i].y, rotate: stdParallaxRefs[i].rotate }}
              >
                <motion.div
                  variants={floatingCard}
                  className="p-8 border border-white/[0.04] group transition-all duration-500 hover:border-[#B89B60]/15 hover:bg-[#111113]"
                  style={{ background: dark.bg }}
                >
                  <div className="flex items-start gap-5">
                    <div
                      className="w-11 h-11 border border-white/[0.06] flex items-center justify-center flex-shrink-0 transition-colors duration-500 group-hover:border-[#B89B60]/30"
                    >
                      <span
                        className="transition-colors duration-500 group-hover:text-[#B89B60]"
                        style={{ color: dark.textMuted }}
                      >
                        {item.icon}
                      </span>
                    </div>
                    <div>
                      <h3
                        className="text-[1rem] font-display font-semibold mb-2 tracking-[-0.01em]"
                        style={{ color: dark.text }}
                      >
                        {item.title}
                      </h3>
                      <p
                        className="text-[14px] leading-[1.7] font-body"
                        style={{ color: dark.textSecondary }}
                      >
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </section>

      {/* ================================================================
          FINAL CTA — Dark
          ================================================================ */}
      <section style={{ background: dark.bg }} className="relative">
        {/* Ambient gold glow — warmer for CTA, with parallax + pulse */}
        <motion.div
          style={{ y: ctaGlowY }}
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          aria-hidden="true"
        >
          <motion.div
            animate={{
              opacity: [0.04, 0.07, 0.04],
              scale: [1, 1.06, 1],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut" as const,
            }}
            className="w-[600px] h-[400px] bg-[#B89B60] rounded-full blur-[200px]"
          />
        </motion.div>

        {/* Second depth layer — subtle emerald glow */}
        <motion.div
          style={{ y: layer1Y }}
          className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-emerald-600/[0.02] rounded-full blur-[160px] pointer-events-none"
          aria-hidden="true"
        />

        {/* Top divider — gold variant */}
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 1, ease: [...easeInOut] }}
            className="h-px bg-gradient-to-r from-transparent via-[#B89B60]/20 to-transparent"
            aria-hidden="true"
          />
        </div>

        <AnimatedSection className="relative mx-auto max-w-3xl px-6 lg:px-12 py-28 lg:py-40 text-center">
          <RevealText
            text={t("ctaTitle")}
            as="h2"
            className="font-display text-[1.85rem] lg:text-[2.8rem] font-semibold tracking-[-0.03em] mb-7 leading-[1.1]"
            style={{ color: dark.text }}
          />
          <motion.p
            variants={fadeUp}
            className="text-[17px] leading-[1.7] max-w-2xl mx-auto mb-14 font-body font-light"
            style={{ color: dark.textSecondary }}
          >
            {t("ctaSubtitle")}
          </motion.p>
          <motion.div
            variants={fadeUp}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <motion.button
              {...buttonMotion}
              onClick={() => setShowRoleModal(true)}
              className="btn-shimmer px-10 py-4 text-[13px] font-medium tracking-[0.06em] uppercase bg-[#B89B60] text-[#09090B] hover:bg-[#C9AC71] transition-all duration-300"
            >
              <span className="relative z-10">{t("ctaAccess")}</span>
            </motion.button>
            <motion.button
              {...buttonMotion}
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="px-10 py-4 text-[13px] font-medium tracking-[0.06em] uppercase border border-white/[0.12] text-[#A8A8A0] hover:text-[#FAFAF5] hover:border-white/[0.24] transition-all duration-300"
            >
              {t("ctaLearnMore")}
            </motion.button>
          </motion.div>
        </AnimatedSection>
      </section>

      {/* ================================================================
          FOOTER — Dark
          ================================================================ */}
      <footer
        className="border-t"
        style={{ background: dark.bg, borderColor: dark.border }}
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-12 py-14">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div
                className="w-6 h-6 border flex items-center justify-center"
                style={{ borderColor: `${gold.primary}44` }}
              >
                <Bank size={14} weight="duotone" style={{ color: gold.primary }} />
              </div>
              <span
                className="text-[11px] tracking-[0.2em] uppercase font-body"
                style={{ color: dark.textMuted }}
              >
                {t("footerTagline")}
              </span>
            </div>
            <div className="flex items-center gap-8 text-[12px] font-body" style={{ color: dark.textMuted }}>
              <a href="/terms" className="hover:text-[#A8A8A0] transition-colors duration-300 link-underline">
                {t("termsOfService")}
              </a>
              <a href="/privacy" className="hover:text-[#A8A8A0] transition-colors duration-300 link-underline">
                {t("privacyPolicy")}
              </a>
              <span>{t("footerCopyright", { year: new Date().getFullYear() })}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ================================================================
          ROLE SELECTION MODAL
          ================================================================ */}
      <AnimatePresence>
        {showRoleModal && (
          <>
            <motion.div
              variants={modalBackdrop}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md"
              onClick={() => setShowRoleModal(false)}
            />

            <motion.div
              variants={modalContent}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="fixed inset-0 z-[101] flex items-center justify-center p-4"
            >
              <div
                className="w-full max-w-md border p-8 lg:p-10"
                style={{ background: dark.cardBg, borderColor: dark.border }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-10">
                  <div>
                    <h2
                      className="text-[1.25rem] font-display font-medium mb-1"
                      style={{ color: dark.text }}
                    >
                      {t("selectRole")}
                    </h2>
                    <p className="text-[13px] font-body" style={{ color: dark.textMuted }}>
                      {t("selectRoleDesc")}
                    </p>
                  </div>
                  <button
                    onClick={() => setShowRoleModal(false)}
                    className="w-8 h-8 flex items-center justify-center transition-colors"
                    style={{ color: dark.textMuted }}
                  >
                    <X size={20} weight="bold" />
                  </button>
                </div>

                {/* Roles */}
                <div className="space-y-2 mb-10">
                  {USER_ROLES.map((role) => (
                    <button
                      key={role.value}
                      className={cn(
                        "w-full flex items-center gap-4 p-4 text-left transition-all duration-300 border",
                        selectedRole === role.value
                          ? "border-[#B89B60]/30"
                          : "border-white/[0.04] hover:border-white/[0.08]"
                      )}
                      style={{
                        background:
                          selectedRole === role.value ? gold.wash : "transparent",
                      }}
                      onClick={() => setSelectedRole(role.value as UserRole)}
                    >
                      <div
                        className={cn(
                          "w-10 h-10 flex items-center justify-center border transition-colors duration-300",
                          selectedRole === role.value
                            ? "border-[#B89B60]/40 text-[#B89B60]"
                            : "border-white/[0.06] text-[#5C5C58]"
                        )}
                      >
                        {roleIcons[role.value]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3
                          className="text-[14px] font-medium transition-colors duration-300"
                          style={{
                            color:
                              selectedRole === role.value
                                ? dark.text
                                : dark.textSecondary,
                          }}
                        >
                          {tRoles(role.value === "asset_manager" ? "assetManager" : role.value)}
                        </h3>
                        <p
                          className="text-[12px] mt-0.5 font-body"
                          style={{ color: dark.textMuted }}
                        >
                          {tRoles(`${role.value === "asset_manager" ? "assetManager" : role.value}Desc`)}
                        </p>
                      </div>
                      <div
                        className={cn(
                          "w-4 h-4 rounded-full border transition-all duration-300 flex items-center justify-center flex-shrink-0",
                          selectedRole === role.value
                            ? "border-[#B89B60] bg-[#B89B60]"
                            : "border-[#5C5C58]/40"
                        )}
                      >
                        {selectedRole === role.value && (
                          <Check size={12} weight="bold" className="text-[#09090B]" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Buttons */}
                <div className="space-y-3">
                  <motion.button
                    {...(selectedRole ? buttonMotion : {})}
                    className={cn(
                      "w-full py-3.5 text-[13px] font-medium tracking-[0.04em] uppercase transition-all duration-300",
                      selectedRole
                        ? "bg-[#B89B60] text-[#09090B] hover:bg-[#C9AC71]"
                        : "bg-[#B89B60]/20 text-[#B89B60]/40 cursor-not-allowed"
                    )}
                    disabled={!selectedRole}
                    onClick={() => handleContinue("register")}
                  >
                    {tAuth("createAccount")}
                  </motion.button>
                  <motion.button
                    {...(selectedRole ? buttonMotion : {})}
                    className={cn(
                      "w-full py-3.5 text-[13px] font-medium tracking-[0.04em] uppercase border transition-all duration-300",
                      selectedRole
                        ? "border-white/[0.12] text-[#A8A8A0] hover:text-[#FAFAF5] hover:border-white/[0.24]"
                        : "border-white/[0.04] text-[#5C5C58]/40 cursor-not-allowed"
                    )}
                    disabled={!selectedRole}
                    onClick={() => handleContinue("login")}
                  >
                    {tAuth("signIn")}
                  </motion.button>
                </div>

                {/* Terms */}
                <p
                  className="text-center text-[11px] mt-8 font-body"
                  style={{ color: dark.textMuted }}
                >
                  {t("termsNotice")}{" "}
                  <a href="/terms" className="text-[#B89B60]/60 hover:text-[#B89B60] transition-colors link-underline">
                    {t("termsOfService")}
                  </a>{" "}
                  &{" "}
                  <a href="/privacy" className="text-[#B89B60]/60 hover:text-[#B89B60] transition-colors link-underline">
                    {t("privacyPolicy")}
                  </a>
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
