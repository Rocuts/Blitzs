"use client";

import { useRef, useEffect, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useTransform,
  animate,
  type Variant,
} from "framer-motion";

/* ─── Premium easing ─── */
const premiumEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* ─── RevealText ─── */

interface RevealTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  staggerDelay?: number;
  once?: boolean;
  blur?: boolean;
}

const wordHidden = (blur: boolean): Variant => ({
  opacity: 0,
  y: 20,
  ...(blur ? { filter: "blur(4px)" } : {}),
});

const wordVisible = (blur: boolean): Variant => ({
  opacity: 1,
  y: 0,
  ...(blur ? { filter: "blur(0px)" } : {}),
});

export function RevealText({
  text,
  as: Tag = "h2",
  className,
  style,
  delay = 0,
  staggerDelay = 0.03,
  once = true,
  blur = true,
}: RevealTextProps) {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once, margin: "-80px" });

  // Respect prefers-reduced-motion
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  if (!text) return null;

  const words = text.split(" ");

  if (reduceMotion) {
    return (
      <Tag ref={ref as React.RefObject<never>} className={className} style={style}>
        {text}
      </Tag>
    );
  }

  const container = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: delay,
      },
    },
  };

  const child = {
    hidden: wordHidden(blur),
    visible: {
      ...wordVisible(blur),
      transition: {
        duration: 0.5,
        ease: premiumEase,
      },
    },
  };

  // We use motion[Tag] via the MotionComponent approach
  const MotionTag = motion.create(Tag);

  return (
    <MotionTag
      ref={ref as React.RefObject<never>}
      className={className}
      style={{ ...style, overflow: "hidden" }}
      variants={container}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
    >
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          variants={child}
          style={{ display: "inline-block", marginRight: "0.25em" }}
        >
          {word}
        </motion.span>
      ))}
    </MotionTag>
  );
}

/* ─── FadeUp ─── */

interface FadeUpProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function FadeUp({ children, delay = 0, className }: FadeUpProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease: premiumEase }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ─── CountUpNumber ─── */

interface CountUpNumberProps {
  target: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

export function CountUpNumber({
  target,
  prefix = "",
  suffix = "",
  duration = 2,
  className,
}: CountUpNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const motionVal = useMotionValue(0);
  const rounded = useTransform(motionVal, (v) => Math.round(v));
  const [display, setDisplay] = useState(`${prefix}0${suffix}`);

  useEffect(() => {
    if (!isInView) return;

    const controls = animate(motionVal, target, {
      duration,
      ease: "easeOut",
    });

    const unsubscribe = rounded.on("change", (v) => {
      setDisplay(`${prefix}${v}${suffix}`);
    });

    return () => {
      controls.stop();
      unsubscribe();
    };
  }, [isInView, target, prefix, suffix, duration, motionVal, rounded]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}
