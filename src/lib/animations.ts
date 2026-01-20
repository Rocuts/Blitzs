import { type Transition, type Variants } from "framer-motion";

// ============================================================================
// SPRING PRESETS - Physics-based animation configurations
// ============================================================================

export const SPRING_PRESETS = {
  // Quick, responsive interactions (buttons, toggles)
  snappy: { type: "spring", stiffness: 400, damping: 30 } as Transition,
  // Smooth, natural movements (modals, cards)
  gentle: { type: "spring", stiffness: 300, damping: 25 } as Transition,
  // Playful, bouncy effects (success states, celebrations)
  bouncy: { type: "spring", stiffness: 500, damping: 15 } as Transition,
  // Soft landing (dropdowns, tooltips)
  soft: { type: "spring", stiffness: 200, damping: 20 } as Transition,
  // Stiff, controlled (sidebars, drawers)
  stiff: { type: "spring", stiffness: 350, damping: 35 } as Transition,
} as const;

// ============================================================================
// DURATION PRESETS - For non-spring animations
// ============================================================================

export const DURATION = {
  instant: 0.1,
  fast: 0.15,
  normal: 0.25,
  slow: 0.4,
  slower: 0.6,
} as const;

// ============================================================================
// EASING PRESETS - Custom easing curves
// ============================================================================

export const EASING = {
  // Smooth deceleration
  easeOut: [0.16, 1, 0.3, 1],
  // Smooth acceleration and deceleration
  easeInOut: [0.87, 0, 0.13, 1],
  // Anticipation before action
  anticipate: [0.36, 0, 0.66, -0.56],
  // Overshoot then settle
  overshoot: [0.34, 1.56, 0.64, 1],
} as const;

// ============================================================================
// ANIMATION VARIANTS - Reusable animation configurations
// ============================================================================

// Fade in from bottom (default entrance)
export const fadeInUp: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 10 },
};

// Fade in from top
export const fadeInDown: Variants = {
  initial: { opacity: 0, y: -20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

// Scale in (modals, popups)
export const scaleIn: Variants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 },
};

// Scale in with slight bounce
export const scaleInBounce: Variants = {
  initial: { opacity: 0, scale: 0.9 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: SPRING_PRESETS.bouncy,
  },
  exit: { opacity: 0, scale: 0.95 },
};

// Slide in from left (sidebars)
export const slideInLeft: Variants = {
  initial: { x: "-100%" },
  animate: { x: 0 },
  exit: { x: "-100%" },
};

// Slide in from right (drawers)
export const slideInRight: Variants = {
  initial: { x: "100%" },
  animate: { x: 0 },
  exit: { x: "100%" },
};

// Slide in from bottom (bottom sheets, toasts)
export const slideInBottom: Variants = {
  initial: { y: "100%" },
  animate: { y: 0 },
  exit: { y: "100%" },
};

// Backdrop fade
export const backdropFade: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

// ============================================================================
// MICRO-INTERACTION VARIANTS
// ============================================================================

// Button press effect
export const buttonTap = {
  scale: 0.98,
  transition: SPRING_PRESETS.snappy,
};

// Button hover effect
export const buttonHover = {
  scale: 1.02,
  transition: SPRING_PRESETS.snappy,
};

// Card hover effect (3D tilt disabled by default, use with mouse position)
export const cardHover = {
  y: -4,
  transition: SPRING_PRESETS.gentle,
};

// Shake animation for errors
export const shake: Variants = {
  initial: { x: 0 },
  shake: {
    x: [0, -10, 10, -10, 10, 0],
    transition: { duration: 0.4 },
  },
};

// Pulse attention effect
export const pulse: Variants = {
  initial: { scale: 1 },
  pulse: {
    scale: [1, 1.05, 1],
    transition: { duration: 0.3 },
  },
};

// ============================================================================
// STAGGER CONFIGURATIONS - For animating lists
// ============================================================================

export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
  exit: {
    transition: {
      staggerChildren: 0.03,
      staggerDirection: -1,
    },
  },
};

export const staggerContainerFast: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0.05,
    },
  },
};

export const staggerContainerSlow: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

// Stagger item (use with staggerContainer)
export const staggerItem: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 10 },
};

// ============================================================================
// LAYOUT ANIMATION HELPERS
// ============================================================================

// Shared layout transition
export const layoutTransition: Transition = {
  type: "spring",
  stiffness: 350,
  damping: 30,
};

// Tab indicator transition
export const tabIndicatorTransition: Transition = {
  type: "spring",
  stiffness: 500,
  damping: 35,
};

// ============================================================================
// GESTURE CONFIGURATIONS
// ============================================================================

// Drag constraints for bottom sheet
export const bottomSheetDrag = {
  drag: "y" as const,
  dragConstraints: { top: 0, bottom: 0 },
  dragElastic: { top: 0, bottom: 0.5 },
};

// Drag constraints for sidebar swipe
export const sidebarSwipe = {
  drag: "x" as const,
  dragConstraints: { left: 0, right: 0 },
  dragElastic: 0.2,
};

// Swipe to dismiss (for toasts, cards)
export const swipeToDismiss = {
  drag: "x" as const,
  dragConstraints: { left: 0, right: 0 },
  dragElastic: 0.5,
};

// ============================================================================
// REDUCED MOTION VARIANTS - Fallbacks for accessibility
// ============================================================================

export const reducedMotionFadeOnly: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

// Helper to get appropriate variant based on reduced motion preference
export function getVariant(
  defaultVariant: Variants,
  reducedMotion: boolean
): Variants {
  return reducedMotion ? reducedMotionFadeOnly : defaultVariant;
}

// ============================================================================
// TRANSITION HELPERS
// ============================================================================

// Create a spring transition with custom settings
export function createSpring(
  stiffness: number = 300,
  damping: number = 25
): Transition {
  return { type: "spring", stiffness, damping };
}

// Create a tween transition with custom duration and easing
export function createTween(
  duration: number = 0.25,
  ease: readonly number[] | number[] = EASING.easeOut
): Transition {
  return { type: "tween", duration, ease: [...ease] };
}
