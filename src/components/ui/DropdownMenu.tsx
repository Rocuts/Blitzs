"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  createContext,
  useContext,
  ReactNode,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { SPRING_PRESETS } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

// Types
export type DropdownPosition = "bottom-start" | "bottom-end" | "top-start" | "top-end";

export interface DropdownItem {
  id: string;
  label: string;
  icon?: string;
  shortcut?: string;
  disabled?: boolean;
  danger?: boolean;
  onClick?: () => void;
}

export interface DropdownGroup {
  id: string;
  label?: string;
  items: DropdownItem[];
}

// Context
interface DropdownContextType {
  isOpen: boolean;
  close: () => void;
  selectedIndex: number;
  setSelectedIndex: (index: number) => void;
}

const DropdownContext = createContext<DropdownContextType | undefined>(undefined);

function useDropdownContext() {
  const context = useContext(DropdownContext);
  if (!context) {
    throw new Error("Dropdown components must be used within a DropdownMenu");
  }
  return context;
}

// Root Component
export interface DropdownMenuProps {
  children: ReactNode;
  trigger: ReactNode;
  position?: DropdownPosition;
  className?: string;
  contentClassName?: string;
  onOpenChange?: (open: boolean) => void;
}

export function DropdownMenu({
  children,
  trigger,
  position = "bottom-end",
  className,
  contentClassName,
  onOpenChange,
}: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const open = useCallback(() => {
    setIsOpen(true);
    setSelectedIndex(-1);
    onOpenChange?.(true);
  }, [onOpenChange]);

  const close = useCallback(() => {
    setIsOpen(false);
    setSelectedIndex(-1);
    onOpenChange?.(false);
  }, [onOpenChange]);

  const toggle = useCallback(() => {
    if (isOpen) {
      close();
    } else {
      open();
    }
  }, [isOpen, open, close]);

  // Click outside to close
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        close();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, close]);

  // Escape to close
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, close]);

  // Position styles
  const positionStyles: Record<DropdownPosition, string> = {
    "bottom-start": "top-full left-0 mt-1",
    "bottom-end": "top-full right-0 mt-1",
    "top-start": "bottom-full left-0 mb-1",
    "top-end": "bottom-full right-0 mb-1",
  };

  // Animation origin
  const animationOrigin: Record<DropdownPosition, string> = {
    "bottom-start": "top left",
    "bottom-end": "top right",
    "top-start": "bottom left",
    "top-end": "bottom right",
  };

  return (
    <DropdownContext.Provider
      value={{ isOpen, close, selectedIndex, setSelectedIndex }}
    >
      <div className={cn("relative inline-block", className)}>
        {/* Trigger */}
        <button
          ref={triggerRef}
          onClick={toggle}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          className="inline-flex"
        >
          {trigger}
        </button>

        {/* Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              ref={menuRef}
              role="menu"
              className={cn(
                "absolute z-50 min-w-[180px] py-1",
                "bg-background-secondary border border-border-light rounded-lg shadow-lg",
                positionStyles[position],
                contentClassName
              )}
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.95 }
              }
              animate={
                reducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, scale: 1 }
              }
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.95 }
              }
              transition={SPRING_PRESETS.snappy}
              style={{ transformOrigin: animationOrigin[position] }}
            >
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DropdownContext.Provider>
  );
}

// Menu Item
export interface DropdownMenuItemProps {
  icon?: string;
  shortcut?: string;
  disabled?: boolean;
  danger?: boolean;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
}

export function DropdownMenuItem({
  icon,
  shortcut,
  disabled = false,
  danger = false,
  onClick,
  children,
  className,
}: DropdownMenuItemProps) {
  const { close } = useDropdownContext();
  const reducedMotion = useReducedMotion();

  const handleClick = () => {
    if (disabled) return;
    onClick?.();
    close();
  };

  return (
    <motion.button
      role="menuitem"
      disabled={disabled}
      onClick={handleClick}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2 text-left text-sm",
        "transition-colors",
        disabled
          ? "opacity-50 cursor-not-allowed"
          : danger
          ? "text-danger hover:bg-danger/10"
          : "text-foreground hover:bg-background-tertiary",
        className
      )}
      whileHover={!disabled && !reducedMotion ? { x: 2 } : undefined}
      whileTap={!disabled && !reducedMotion ? { scale: 0.98 } : undefined}
    >
      {icon && (
        <span
          className={cn(
            "material-symbols-outlined text-[18px]",
            danger ? "text-danger" : "text-foreground-muted"
          )}
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      <span className="flex-1">{children}</span>
      {shortcut && (
        <kbd className="text-xs text-foreground-muted bg-background-tertiary px-1.5 py-0.5 rounded">
          {shortcut}
        </kbd>
      )}
    </motion.button>
  );
}

// Menu Label (non-interactive header)
export function DropdownMenuLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "px-3 py-1.5 text-xs font-medium text-foreground-muted uppercase tracking-wider",
        className
      )}
    >
      {children}
    </div>
  );
}

// Menu Separator
export function DropdownMenuSeparator({ className }: { className?: string }) {
  return (
    <div
      role="separator"
      className={cn("my-1 h-px bg-border-light", className)}
    />
  );
}

// Menu Group
export function DropdownMenuGroup({
  label,
  children,
  className,
}: {
  label?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div role="group" className={className}>
      {label && <DropdownMenuLabel>{label}</DropdownMenuLabel>}
      {children}
    </div>
  );
}

// Utility component for common dropdown patterns
export function SimpleDropdownMenu({
  trigger,
  items,
  groups,
  position = "bottom-end",
  className,
}: {
  trigger: ReactNode;
  items?: DropdownItem[];
  groups?: DropdownGroup[];
  position?: DropdownPosition;
  className?: string;
}) {
  const renderItems = (itemList: DropdownItem[]) =>
    itemList.map((item) => (
      <DropdownMenuItem
        key={item.id}
        icon={item.icon}
        shortcut={item.shortcut}
        disabled={item.disabled}
        danger={item.danger}
        onClick={item.onClick}
      >
        {item.label}
      </DropdownMenuItem>
    ));

  return (
    <DropdownMenu trigger={trigger} position={position} className={className}>
      {items && renderItems(items)}
      {groups?.map((group, index) => (
        <div key={group.id}>
          {index > 0 && <DropdownMenuSeparator />}
          <DropdownMenuGroup label={group.label}>
            {renderItems(group.items)}
          </DropdownMenuGroup>
        </div>
      ))}
    </DropdownMenu>
  );
}
