"use client";

import {
  useMotionValue,
  useTransform,
  useSpring,
  useScroll,
  useInView,
  type Variants,
  type Transition,
} from "framer-motion";
import { useEffect, useRef, useState, useCallback } from "react";

// ============================================================================
// EASING SYSTEM
// Named curves for institutional, premium motion
// ============================================================================

/** Smooth deceleration -- entrances, elements appearing */
export const easeOut = [0.22, 1, 0.36, 1] as const;

/** Symmetrical -- state transitions, cross-fades */
export const easeInOut = [0.76, 0, 0.24, 1] as const;

/** Subtle spring -- interactive feedback (buttons, cards) */
export const spring: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.8,
};

/** Gentle spring -- larger movements (modals, panels) */
export const springGentle: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 28,
  mass: 1,
};

// ============================================================================
// 1. ANIMATION VARIANTS
// All use hidden/visible to match the existing AnimatedSection pattern
// ============================================================================

/** Refined fade-up -- primary entrance for most elements */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: [...easeOut] },
  },
};

/** Fade-down -- top-entering elements (nav, dropdowns) */
export const fadeDown: Variants = {
  hidden: { opacity: 0, y: -20, filter: "blur(3px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: [...easeOut] },
  },
};

/** Pure opacity fade -- overlays, backgrounds, ambient elements */
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.6, ease: [...easeInOut] },
  },
};

/** Scale-in -- cards, modals, focused elements */
export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.5, ease: [...easeOut] },
  },
};

/** Slide from left -- asymmetric layouts, left-column content */
export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -40, filter: "blur(3px)" },
  visible: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transition: { duration: 0.75, ease: [...easeOut] },
  },
};

/** Slide from right -- asymmetric layouts, right-column content */
export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 40, filter: "blur(3px)" },
  visible: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transition: { duration: 0.75, ease: [...easeOut] },
  },
};

/** Stagger parent -- orchestrates children with deliberate rhythm */
export const stagger: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.08,
    },
  },
};

/** Slower stagger for hero -- more cinematic pacing */
export const staggerHero: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.2,
    },
  },
};

/** Fast stagger for grids -- keeps it snappy */
export const staggerGrid: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.05,
    },
  },
};

// ============================================================================
// 2. LINE DRAW VARIANT (for decorative lines)
// ============================================================================

export const lineDraw: Variants = {
  hidden: { scaleX: 0, originX: 0 },
  visible: {
    scaleX: 1,
    transition: { duration: 1.2, ease: [...easeInOut] },
  },
};

export const lineDrawVertical: Variants = {
  hidden: { scaleY: 0, originY: 0 },
  visible: {
    scaleY: 1,
    transition: { duration: 1.4, ease: [...easeInOut] },
  },
};

// ============================================================================
// 3. STEP NUMBER PULSE (workflow section)
// ============================================================================

export const stepNumberPulse: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: [0.8, 1.08, 1],
    transition: {
      opacity: { duration: 0.4, ease: [...easeOut] },
      scale: { duration: 0.6, ease: [...easeOut], times: [0, 0.6, 1] },
    },
  },
};

// ============================================================================
// 4. CUSTOM HOOKS
// ============================================================================

/**
 * useCountUp -- Animate a number from 0 to `target` when element enters view.
 * Uses useMotionValue + useSpring for GPU-accelerated counting.
 * Returns { ref, rounded } where `rounded` is the display value.
 */
export function useCountUp(
  target: number,
  options?: {
    duration?: number;
    /** Decimal places in output */
    decimals?: number;
    /** Prefix string (e.g. "$") */
    prefix?: string;
    /** Suffix string (e.g. "M", "%", "+") */
    suffix?: string;
  }
) {
  const {
    duration = 2,
    decimals = 0,
    prefix = "",
    suffix = "",
  } = options ?? {};

  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const motionVal = useMotionValue(0);
  const springVal = useSpring(motionVal, {
    stiffness: 60,
    damping: 30,
    duration: duration,
  });
  const [display, setDisplay] = useState(`${prefix}0${suffix}`);

  useEffect(() => {
    if (isInView) {
      motionVal.set(target);
    }
  }, [isInView, motionVal, target]);

  useEffect(() => {
    const unsubscribe = springVal.on("change", (latest) => {
      const rounded = decimals > 0
        ? latest.toFixed(decimals)
        : Math.round(latest).toLocaleString();
      setDisplay(`${prefix}${rounded}${suffix}`);
    });
    return unsubscribe;
  }, [springVal, decimals, prefix, suffix]);

  return { ref, display, isInView };
}

/**
 * useScrollFade -- Fades an element's opacity based on scroll position.
 * Designed for hero sections that should dissolve as user scrolls down.
 * Returns { ref, opacity, y } motion values to spread onto a motion element.
 */
export function useScrollFade(options?: {
  /** Distance in px over which the fade completes (default 400) */
  distance?: number;
  /** Parallax offset multiplier (default 0.3) */
  parallax?: number;
}) {
  const { distance = 400, parallax = 0.3 } = options ?? {};
  const ref = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();

  const opacity = useTransform(scrollY, [0, distance], [1, 0]);
  const y = useTransform(scrollY, [0, distance], [0, distance * parallax]);

  return { ref, opacity, y };
}

/**
 * useParallax -- Subtle parallax offset for ambient elements (glows, bg shapes).
 * Positive rate = moves slower than scroll. Negative = moves faster.
 */
export function useParallax(rate: number = 0.15) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, (v) => v * -rate);
  return y;
}

/**
 * useSectionInView -- Wraps useInView with standard landing-page defaults.
 * Returns ref + isInView boolean.
 */
export function useSectionInView(margin: string = "-80px") {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: margin as `${number}px` });
  return { ref, isInView };
}

// ============================================================================
// 5. MICROINTERACTION PROPS
// Spread these onto motion elements for hover/tap states.
// ============================================================================

/** Button: subtle lift on hover, settle on press */
export const buttonMotion = {
  whileHover: { y: -1, transition: spring },
  whileTap: { y: 0, scale: 0.995, transition: spring },
};

/** Card: border-glow implied via className, lift on hover */
export const cardMotion = {
  whileHover: {
    y: -3,
    transition: { ...springGentle },
  },
};

/** Icon: scale to gold size on hover (pair with CSS color transition) */
export const iconHoverMotion = {
  whileHover: { scale: 1.08, transition: spring },
};

// ============================================================================
// 6. PAGE LOAD TRANSITION
// Wrap the entire page in this variant for an initial reveal.
// ============================================================================

export const pageReveal: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.5,
      ease: [...easeInOut],
    },
  },
};

// ============================================================================
// 7. AMBIENT GLOW ANIMATION
// For the hero ambient glow that subtly pulses.
// ============================================================================

export const ambientGlow = {
  animate: {
    opacity: [0.025, 0.045, 0.025],
    scale: [1, 1.04, 1],
  },
  transition: {
    duration: 8,
    repeat: Infinity,
    ease: "easeInOut" as const,
  },
};

// ============================================================================
// 8. SCROLL INDICATOR
// Smooth looping animation for the scroll hint line.
// ============================================================================

export const scrollIndicator = {
  animate: { y: [0, 10, 0] },
  transition: {
    duration: 2.8,
    repeat: Infinity,
    ease: [...easeInOut],
  },
};

// ============================================================================
// 9. MODAL VARIANTS
// ============================================================================

export const modalBackdrop: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.25 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

export const modalContent: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.97, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.4, ease: [...easeOut] },
  },
  exit: {
    opacity: 0,
    y: 10,
    scale: 0.97,
    filter: "blur(2px)",
    transition: { duration: 0.25, ease: [...easeInOut] },
  },
};

// ============================================================================
// 10. MULTI-LAYER PARALLAX
// Creates three parallax layers with different speeds for depth effect.
// ============================================================================

/**
 * useMultiLayerParallax -- Creates three depth layers for background parallax.
 * layer1 (background): slowest, rate 0.05
 * layer2 (mid): medium, rate 0.15
 * layer3 (foreground): fastest, rate 0.25
 */
export function useMultiLayerParallax() {
  const { scrollY } = useScroll();
  const layer1Y = useTransform(scrollY, (v) => v * -0.05);
  const layer2Y = useTransform(scrollY, (v) => v * -0.15);
  const layer3Y = useTransform(scrollY, (v) => v * -0.25);
  return { layer1Y, layer2Y, layer3Y };
}

// ============================================================================
// 11. ELEMENT PARALLAX
// For individual elements based on viewport position (not global scroll).
// ============================================================================

/**
 * useElementParallax -- Creates a parallax offset based on the element's
 * position in the viewport using scroll progress within element bounds.
 * Returns { ref, y, rotate } motion values.
 */
export function useElementParallax(rate: number = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [rate * 100, rate * -100]);
  const rotate = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [rate * 0.5, 0, rate * -0.5]
  );
  return { ref, y, rotate };
}

// ============================================================================
// 12. FLOATING CARD VARIANT
// Cards that subtly float and shift on scroll with spring animation.
// ============================================================================

export const floatingCard: Variants = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 260,
      damping: 28,
      mass: 0.9,
    },
  },
};

// ============================================================================
// 13. SECTION REVEAL VARIANT
// For section transitions with a smooth clip/overlap effect.
// ============================================================================

export const sectionReveal: Variants = {
  hidden: { opacity: 0, y: 60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [...easeOut] },
  },
};

// ============================================================================
// 14. WORD REVEAL VARIANT
// Word-by-word text animation with blur effect.
// ============================================================================

export const wordReveal: Variants = {
  hidden: { opacity: 0, y: 20, filter: "blur(4px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.5, ease: [...easeOut] },
  },
};

export const wordRevealContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.1,
    },
  },
};

// ============================================================================
// 15. SCROLL-LINKED LINE ANIMATION
// For connecting lines that animate their scaleX based on scroll progress.
// ============================================================================

/**
 * useScrollLinkedLine -- Returns ref and scaleX motion value that
 * animates from 0 to 1 as the element scrolls through the viewport.
 */
export function useScrollLinkedLine() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.8", "end 0.3"],
  });
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return { ref: ref, scaleX };
}
