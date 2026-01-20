"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SPRING_PRESETS, fadeInUp, staggerContainer } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Button } from "./Button";

export type EmptyStateVariant = "default" | "error" | "search" | "no-data" | "success";

export interface EmptyStateAction {
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary" | "ghost";
  icon?: string;
}

export interface EmptyStateProps {
  variant?: EmptyStateVariant;
  icon?: string;
  title: string;
  description?: string;
  actions?: EmptyStateAction[];
  className?: string;
  size?: "sm" | "md" | "lg";
}

const variantConfig: Record<
  EmptyStateVariant,
  { icon: string; iconColor: string; bgColor: string }
> = {
  default: {
    icon: "folder_open",
    iconColor: "text-foreground-muted",
    bgColor: "bg-background-tertiary",
  },
  error: {
    icon: "error",
    iconColor: "text-danger",
    bgColor: "bg-danger/10",
  },
  search: {
    icon: "search_off",
    iconColor: "text-foreground-muted",
    bgColor: "bg-background-tertiary",
  },
  "no-data": {
    icon: "inbox",
    iconColor: "text-foreground-muted",
    bgColor: "bg-background-tertiary",
  },
  success: {
    icon: "check_circle",
    iconColor: "text-success",
    bgColor: "bg-success/10",
  },
};

const sizeConfig = {
  sm: {
    container: "py-8",
    iconWrapper: "w-12 h-12",
    iconSize: "text-[24px]",
    title: "text-base",
    description: "text-sm",
  },
  md: {
    container: "py-12",
    iconWrapper: "w-16 h-16",
    iconSize: "text-[32px]",
    title: "text-lg",
    description: "text-sm",
  },
  lg: {
    container: "py-16",
    iconWrapper: "w-20 h-20",
    iconSize: "text-[40px]",
    title: "text-xl",
    description: "text-base",
  },
};

export function EmptyState({
  variant = "default",
  icon,
  title,
  description,
  actions,
  className,
  size = "md",
}: EmptyStateProps) {
  const reducedMotion = useReducedMotion();
  const config = variantConfig[variant];
  const sizes = sizeConfig[size];

  const displayIcon = icon || config.icon;

  return (
    <motion.div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        sizes.container,
        className
      )}
      initial={reducedMotion ? {} : "hidden"}
      animate="visible"
      variants={staggerContainer}
    >
      {/* Icon */}
      <motion.div
        className={cn(
          "rounded-full flex items-center justify-center mb-4",
          config.bgColor,
          sizes.iconWrapper
        )}
        variants={reducedMotion ? {} : fadeInUp}
        whileHover={reducedMotion ? undefined : { scale: 1.05 }}
        transition={SPRING_PRESETS.gentle}
      >
        <span
          className={cn(
            "material-symbols-outlined",
            config.iconColor,
            sizes.iconSize
          )}
          aria-hidden="true"
        >
          {displayIcon}
        </span>
      </motion.div>

      {/* Title */}
      <motion.h3
        className={cn("font-semibold text-foreground mb-2", sizes.title)}
        variants={reducedMotion ? {} : fadeInUp}
      >
        {title}
      </motion.h3>

      {/* Description */}
      {description && (
        <motion.p
          className={cn(
            "text-foreground-secondary max-w-sm mb-6",
            sizes.description
          )}
          variants={reducedMotion ? {} : fadeInUp}
        >
          {description}
        </motion.p>
      )}

      {/* Actions */}
      {actions && actions.length > 0 && (
        <motion.div
          className="flex flex-wrap items-center justify-center gap-3"
          variants={reducedMotion ? {} : fadeInUp}
        >
          {actions.map((action, index) => (
            <Button
              key={index}
              variant={action.variant || (index === 0 ? "primary" : "secondary")}
              onClick={action.onClick}
              icon={action.icon}
            >
              {action.label}
            </Button>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}

// Pre-built empty states for common scenarios
export function EmptySearchState({
  query,
  onClear,
}: {
  query?: string;
  onClear?: () => void;
}) {
  return (
    <EmptyState
      variant="search"
      title="No results found"
      description={
        query
          ? `We couldn't find anything matching "${query}". Try a different search term.`
          : "Try adjusting your search or filter to find what you're looking for."
      }
      actions={
        onClear
          ? [
              {
                label: "Clear search",
                onClick: onClear,
                variant: "secondary",
                icon: "close",
              },
            ]
          : undefined
      }
    />
  );
}

export function EmptyDataState({
  entity = "items",
  onCreate,
}: {
  entity?: string;
  onCreate?: () => void;
}) {
  return (
    <EmptyState
      variant="no-data"
      title={`No ${entity} yet`}
      description={`Get started by creating your first ${entity.replace(/s$/, "")}.`}
      actions={
        onCreate
          ? [
              {
                label: `Create ${entity.replace(/s$/, "")}`,
                onClick: onCreate,
                variant: "primary",
                icon: "add",
              },
            ]
          : undefined
      }
    />
  );
}

export function EmptyErrorState({
  message,
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <EmptyState
      variant="error"
      title="Something went wrong"
      description={message || "An error occurred while loading. Please try again."}
      actions={
        onRetry
          ? [
              {
                label: "Try again",
                onClick: onRetry,
                variant: "primary",
                icon: "refresh",
              },
            ]
          : undefined
      }
    />
  );
}
