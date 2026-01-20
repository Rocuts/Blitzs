"use client";

import { useState, useEffect } from "react";

/**
 * Hook to detect user's preference for reduced motion
 * Returns true if the user has requested reduced motion in their system settings
 *
 * Usage:
 * ```tsx
 * const reducedMotion = useReducedMotion();
 *
 * return (
 *   <motion.div
 *     variants={reducedMotion ? reducedMotionFadeOnly : fadeInUp}
 *     initial="initial"
 *     animate="animate"
 *   />
 * );
 * ```
 */
export function useReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    // Check if window is available (client-side)
    if (typeof window === "undefined") return;

    // Create media query
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Set initial value
    setReducedMotion(mediaQuery.matches);

    // Handler for changes
    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };

    // Add listener
    mediaQuery.addEventListener("change", handleChange);

    // Cleanup
    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  return reducedMotion;
}

/**
 * Hook that returns animation props based on reduced motion preference
 * Provides a convenient way to conditionally disable animations
 */
export function useMotionPreference() {
  const reducedMotion = useReducedMotion();

  return {
    reducedMotion,
    // Returns empty object if reduced motion is preferred, otherwise returns the animations
    animate: <T extends object>(animations: T): T | object =>
      reducedMotion ? {} : animations,
    // Returns instant transition if reduced motion is preferred
    transition: (defaultTransition: object) =>
      reducedMotion ? { duration: 0 } : defaultTransition,
  };
}

export default useReducedMotion;
