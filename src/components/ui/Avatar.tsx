"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  name?: string;
  size?: "sm" | "md" | "lg" | "xl";
  status?: "online" | "offline" | "busy" | "away";
}

const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, alt, name, size = "md", status, ...props }, ref) => {
    const sizes = {
      sm: "w-8 h-8 text-xs",
      md: "w-10 h-10 text-sm",
      lg: "w-12 h-12 text-base",
      xl: "w-16 h-16 text-lg",
    };

    const statusSizes = {
      sm: "w-2 h-2 right-0 bottom-0",
      md: "w-2.5 h-2.5 right-0 bottom-0",
      lg: "w-3 h-3 right-0.5 bottom-0.5",
      xl: "w-4 h-4 right-0.5 bottom-0.5",
    };

    const statusColors = {
      online: "bg-success",
      offline: "bg-foreground-muted",
      busy: "bg-danger",
      away: "bg-warning",
    };

    const getInitials = (name?: string): string => {
      if (!name) return "?";
      const parts = name.split(" ");
      if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
      }
      return name.slice(0, 2).toUpperCase();
    };

    return (
      <div
        ref={ref}
        className={cn("relative inline-block flex-shrink-0", className)}
        {...props}
      >
        {src ? (
          <img
            src={src}
            alt={alt || (name ? `Avatar of ${name}` : "")}
            className={cn(
              "rounded-full object-cover bg-background-tertiary",
              sizes[size]
            )}
          />
        ) : (
          <div
            role="img"
            aria-label={name ? `Avatar of ${name}` : "User avatar"}
            className={cn(
              "rounded-full flex items-center justify-center font-medium",
              "bg-accent/20 text-accent",
              sizes[size]
            )}
          >
            {getInitials(name)}
          </div>
        )}
        {status && (
          <span
            aria-hidden="true"
            className={cn(
              "absolute rounded-full border-2 border-background-secondary",
              statusSizes[size],
              statusColors[status]
            )}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = "Avatar";

export { Avatar };
