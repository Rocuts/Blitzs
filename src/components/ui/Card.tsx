"use client";

import { forwardRef, useState, useRef } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { SPRING_PRESETS } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface CardProps
  extends Omit<HTMLMotionProps<"div">, "onAnimationStart"> {
  variant?: "default" | "outlined" | "elevated" | "glass" | "glass-strong" | "glass-subtle" | "glass-gradient";
  padding?: "none" | "sm" | "md" | "lg";
  hover?: boolean;
  interactive?: boolean;
  glow?: boolean;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant = "default",
      padding = "md",
      hover = false,
      interactive = false,
      glow = false,
      children,
      ...props
    },
    ref
  ) => {
    const reducedMotion = useReducedMotion();
    const cardRef = useRef<HTMLDivElement>(null);
    const [rotateX, setRotateX] = useState(0);
    const [rotateY, setRotateY] = useState(0);

    const baseStyles = "rounded-2xl";

    const variants = {
      default: "bg-background-elevated border border-border-light shadow-sm",
      outlined: "bg-transparent border border-border",
      elevated: "bg-background-elevated shadow-lg",
      glass: "glass",
      "glass-strong": "glass-strong",
      "glass-subtle": "glass-subtle",
      "glass-gradient": "glass-gradient-border",
    };

    const paddings = {
      none: "",
      sm: "p-4",
      md: "p-6",
      lg: "p-8",
    };

    // 3D tilt effect on mouse move (only for interactive cards)
    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
      if (!interactive || reducedMotion || !cardRef.current) return;

      const card = cardRef.current;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Calculate rotation (max 5 degrees)
      const rotateXValue = ((y - centerY) / centerY) * -5;
      const rotateYValue = ((x - centerX) / centerX) * 5;

      setRotateX(rotateXValue);
      setRotateY(rotateYValue);
    };

    const handleMouseLeave = () => {
      setRotateX(0);
      setRotateY(0);
    };

    const shouldAnimate = (hover || interactive) && !reducedMotion;

    return (
      <motion.div
        ref={(node) => {
          // Handle both refs
          if (typeof ref === "function") {
            ref(node);
          } else if (ref) {
            ref.current = node;
          }
          (cardRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }}
        className={cn(
          baseStyles,
          variants[variant],
          paddings[padding],
          (hover || interactive) && "cursor-pointer",
          glow && "card-glow",
          className
        )}
        onMouseMove={interactive ? handleMouseMove : undefined}
        onMouseLeave={interactive ? handleMouseLeave : undefined}
        whileHover={
          shouldAnimate
            ? {
                y: -4,
                boxShadow: "0 20px 40px -10px rgba(0, 0, 0, 0.3)",
              }
            : undefined
        }
        animate={
          interactive && !reducedMotion
            ? {
                rotateX,
                rotateY,
                transformPerspective: 1000,
              }
            : undefined
        }
        transition={SPRING_PRESETS.gentle}
        style={{
          transformStyle: interactive ? "preserve-3d" : undefined,
        }}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

Card.displayName = "Card";

// Card Header component
export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, title, description, action, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("flex items-start justify-between gap-4 mb-4", className)}
        {...props}
      >
        {(title || description) && (
          <div className="flex-1">
            {title && (
              <h3 className="text-lg font-semibold text-foreground font-display">
                {title}
              </h3>
            )}
            {description && (
              <p className="text-sm text-foreground-secondary mt-1">
                {description}
              </p>
            )}
          </div>
        )}
        {action && <div className="flex-shrink-0">{action}</div>}
        {children}
      </div>
    );
  }
);

CardHeader.displayName = "CardHeader";

// Card Content component
const CardContent = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  return (
    <div ref={ref} className={cn("", className)} {...props}>
      {children}
    </div>
  );
});

CardContent.displayName = "CardContent";

// Card Footer component
const CardFooter = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        "flex items-center gap-3 mt-4 pt-4 border-t border-border-light",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});

CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardContent, CardFooter };
