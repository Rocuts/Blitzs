"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui";

interface AuthHeroProps {
  title?: string;
  subtitle?: string;
}

export function AuthHero({
  title,
  subtitle,
}: AuthHeroProps) {
  const t = useTranslations("components");
  const resolvedTitle = title || t("heroDefaultTitle");
  const resolvedSubtitle = subtitle || t("heroDefaultSubtitle");

  return (
    <div className="relative hidden lg:flex lg:w-1/2 xl:w-[55%] flex-col justify-between p-12 bg-gradient-to-br from-background via-background-secondary to-background overflow-hidden">
      {/* Logo */}
      <div className="flex items-center gap-3 z-10">
        <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
          <span className="material-symbols-outlined text-white text-[24px]">
            account_balance
          </span>
        </div>
        <span className="font-display font-bold text-xl text-foreground">
          BLITZS
        </span>
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-lg">
        <Badge variant="info" icon="verified" className="mb-6">
          {t("blockchainSecured")}
        </Badge>

        <h1 className="text-4xl xl:text-5xl font-display font-bold text-foreground leading-tight mb-6">
          {resolvedTitle}
        </h1>

        <p className="text-lg text-foreground-secondary mb-8">
          {resolvedSubtitle}
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-3xl font-display font-bold text-foreground">
              $4.2B+
            </p>
            <p className="text-sm text-foreground-muted">{t("assetsManaged")}</p>
          </div>
          <div>
            <p className="text-3xl font-display font-bold text-foreground">
              12K+
            </p>
            <p className="text-sm text-foreground-muted">{t("verifiedInvestors")}</p>
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Gradient Orbs */}
        <div className="absolute top-1/4 -right-32 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -left-32 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />

        {/* 3D Cube Illustration with Animated Nodes */}
        <div className="absolute bottom-12 right-12 w-64 h-64 xl:w-80 xl:h-80">
          <svg viewBox="0 0 200 200" className="w-full h-full opacity-40">
            {/* Cube outline with animated lines */}
            <g stroke="currentColor" strokeWidth="1" fill="none" className="text-accent blockchain-lines">
              {/* Front face */}
              <path d="M50 80 L100 50 L150 80 L150 140 L100 170 L50 140 Z" />
              {/* Top face */}
              <path d="M50 80 L100 50 L150 80 L100 110 Z" fill="currentColor" fillOpacity="0.1" />
              {/* Right face */}
              <path d="M100 110 L150 80 L150 140 L100 170 Z" fill="currentColor" fillOpacity="0.05" />
              {/* Internal lines */}
              <path d="M100 110 L100 170" />
              <path d="M50 80 L100 110" />
            </g>

            {/* Animated Blockchain nodes - Main cube vertices */}
            <g className="text-accent">
              <circle cx="50" cy="80" r="4" fill="currentColor" className="blockchain-node-1" />
              <circle cx="100" cy="50" r="4" fill="currentColor" className="blockchain-node-2" />
              <circle cx="150" cy="80" r="4" fill="currentColor" className="blockchain-node-3" />
              <circle cx="150" cy="140" r="4" fill="currentColor" className="blockchain-node-4" />
              <circle cx="100" cy="170" r="4" fill="currentColor" className="blockchain-node-5" />
              <circle cx="50" cy="140" r="4" fill="currentColor" className="blockchain-node-6" />
              <circle cx="100" cy="110" r="5" fill="currentColor" className="blockchain-node-center" />
            </g>

            {/* Additional decorative elements - Outer nodes */}
            <g className="text-accent/50">
              <circle cx="30" cy="100" r="2" fill="currentColor" className="blockchain-outer-1" />
              <circle cx="170" cy="100" r="2" fill="currentColor" className="blockchain-outer-2" />
              <circle cx="100" cy="30" r="2" fill="currentColor" className="blockchain-outer-3" />
              <circle cx="100" cy="190" r="2" fill="currentColor" className="blockchain-outer-4" />
            </g>

            {/* Floating particles around the cube */}
            <g className="text-accent/30">
              <circle cx="70" cy="60" r="1.5" fill="currentColor" className="blockchain-particle-1" />
              <circle cx="130" cy="60" r="1.5" fill="currentColor" className="blockchain-particle-2" />
              <circle cx="160" cy="110" r="1.5" fill="currentColor" className="blockchain-particle-3" />
              <circle cx="130" cy="160" r="1.5" fill="currentColor" className="blockchain-particle-4" />
              <circle cx="70" cy="160" r="1.5" fill="currentColor" className="blockchain-particle-5" />
              <circle cx="40" cy="110" r="1.5" fill="currentColor" className="blockchain-particle-6" />
            </g>
          </svg>
        </div>

        {/* Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: "50px 50px",
          }}
        />
      </div>

      {/* Footer */}
      <div className="flex items-center gap-6 text-sm text-foreground-muted z-10">
        <span>© 2026 BLITZS</span>
        <a href="#" className="hover:text-foreground transition-colors">{t("privacy")}</a>
        <a href="#" className="hover:text-foreground transition-colors">{t("terms")}</a>
      </div>
    </div>
  );
}
