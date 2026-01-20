"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { SPRING_PRESETS } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

// Types
export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  shortcut?: string[];
  category?: string;
  onSelect: () => void;
  keywords?: string[];
}

export interface CommandCategory {
  id: string;
  label: string;
  items: CommandItem[];
}

interface CommandPaletteContextType {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  registerCommands: (commands: CommandItem[]) => void;
  unregisterCommands: (ids: string[]) => void;
}

const CommandPaletteContext = createContext<CommandPaletteContextType | undefined>(
  undefined
);

// Provider
export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [commands, setCommands] = useState<CommandItem[]>([]);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

  const registerCommands = useCallback((newCommands: CommandItem[]) => {
    setCommands((prev) => {
      const existingIds = new Set(prev.map((c) => c.id));
      const filtered = newCommands.filter((c) => !existingIds.has(c.id));
      return [...prev, ...filtered];
    });
  }, []);

  const unregisterCommands = useCallback((ids: string[]) => {
    setCommands((prev) => prev.filter((c) => !ids.includes(c.id)));
  }, []);

  // Global keyboard shortcut (⌘K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        toggle();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [toggle]);

  return (
    <CommandPaletteContext.Provider
      value={{ isOpen, open, close, toggle, registerCommands, unregisterCommands }}
    >
      {children}
      <CommandPaletteModal
        isOpen={isOpen}
        onClose={close}
        commands={commands}
      />
    </CommandPaletteContext.Provider>
  );
}

// Hook
export function useCommandPalette() {
  const context = useContext(CommandPaletteContext);
  if (!context) {
    throw new Error("useCommandPalette must be used within a CommandPaletteProvider");
  }
  return context;
}

// Fuzzy search function
function fuzzySearch(query: string, items: CommandItem[]): CommandItem[] {
  if (!query.trim()) return items;

  const lowerQuery = query.toLowerCase();

  return items
    .map((item) => {
      const labelMatch = item.label.toLowerCase().includes(lowerQuery);
      const descMatch = item.description?.toLowerCase().includes(lowerQuery);
      const keywordMatch = item.keywords?.some((k) =>
        k.toLowerCase().includes(lowerQuery)
      );
      const categoryMatch = item.category?.toLowerCase().includes(lowerQuery);

      const score =
        (labelMatch ? 3 : 0) +
        (descMatch ? 2 : 0) +
        (keywordMatch ? 1 : 0) +
        (categoryMatch ? 1 : 0);

      return { item, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}

// Group items by category
function groupByCategory(items: CommandItem[]): CommandCategory[] {
  const groups: Record<string, CommandItem[]> = {};
  const noCategory: CommandItem[] = [];

  items.forEach((item) => {
    if (item.category) {
      if (!groups[item.category]) {
        groups[item.category] = [];
      }
      groups[item.category].push(item);
    } else {
      noCategory.push(item);
    }
  });

  const categories: CommandCategory[] = Object.entries(groups).map(
    ([label, items]) => ({
      id: label.toLowerCase().replace(/\s+/g, "-"),
      label,
      items,
    })
  );

  if (noCategory.length > 0) {
    categories.unshift({
      id: "general",
      label: "General",
      items: noCategory,
    });
  }

  return categories;
}

// Modal Component
function CommandPaletteModal({
  isOpen,
  onClose,
  commands,
}: {
  isOpen: boolean;
  onClose: () => void;
  commands: CommandItem[];
}) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const filteredItems = fuzzySearch(query, commands);
  const categories = groupByCategory(filteredItems);
  const flatItems = categories.flatMap((c) => c.items);

  // Reset on open
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev < flatItems.length - 1 ? prev + 1 : 0
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev > 0 ? prev - 1 : flatItems.length - 1
          );
          break;
        case "Enter":
          e.preventDefault();
          if (flatItems[selectedIndex]) {
            flatItems[selectedIndex].onSelect();
            onClose();
          }
          break;
        case "Escape":
          e.preventDefault();
          onClose();
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, flatItems, selectedIndex, onClose]);

  // Scroll selected item into view
  useEffect(() => {
    const selectedElement = listRef.current?.querySelector(
      `[data-index="${selectedIndex}"]`
    );
    selectedElement?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  // Reset selection when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Prevent body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh]">
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          />

          {/* Palette */}
          <motion.div
            className={cn(
              "relative w-full max-w-xl mx-4",
              "bg-background-secondary border border-border-light",
              "rounded-xl shadow-2xl overflow-hidden"
            )}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.95, y: -20 }
            }
            animate={
              reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.95, y: -20 }
            }
            transition={SPRING_PRESETS.snappy}
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 px-4 border-b border-border-light">
              <span
                className="material-symbols-outlined text-foreground-muted"
                aria-hidden="true"
              >
                search
              </span>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or search..."
                className={cn(
                  "flex-1 h-14 bg-transparent text-foreground",
                  "placeholder:text-foreground-muted",
                  "focus:outline-none"
                )}
              />
              <kbd className="hidden sm:flex items-center gap-1 px-2 py-1 text-xs text-foreground-muted bg-background-tertiary rounded">
                <span>esc</span>
              </kbd>
            </div>

            {/* Results */}
            <div
              ref={listRef}
              className="max-h-80 overflow-y-auto p-2"
              role="listbox"
            >
              {flatItems.length === 0 ? (
                <div className="py-8 text-center text-foreground-muted">
                  <span
                    className="material-symbols-outlined text-[48px] mb-2 opacity-50"
                    aria-hidden="true"
                  >
                    search_off
                  </span>
                  <p>No results found</p>
                </div>
              ) : (
                categories.map((category) => (
                  <div key={category.id} className="mb-2">
                    <div className="px-2 py-1.5 text-xs font-medium text-foreground-muted uppercase tracking-wider">
                      {category.label}
                    </div>
                    {category.items.map((item) => {
                      const globalIndex = flatItems.indexOf(item);
                      const isSelected = globalIndex === selectedIndex;

                      return (
                        <motion.button
                          key={item.id}
                          data-index={globalIndex}
                          onClick={() => {
                            item.onSelect();
                            onClose();
                          }}
                          onMouseEnter={() => setSelectedIndex(globalIndex)}
                          className={cn(
                            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left",
                            "transition-colors",
                            isSelected
                              ? "bg-accent text-white"
                              : "text-foreground hover:bg-background-tertiary"
                          )}
                          role="option"
                          aria-selected={isSelected}
                          whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                        >
                          {item.icon && (
                            <span
                              className={cn(
                                "material-symbols-outlined text-[20px]",
                                isSelected
                                  ? "text-white"
                                  : "text-foreground-muted"
                              )}
                              aria-hidden="true"
                            >
                              {item.icon}
                            </span>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="font-medium truncate">
                              {item.label}
                            </div>
                            {item.description && (
                              <div
                                className={cn(
                                  "text-sm truncate",
                                  isSelected
                                    ? "text-white/80"
                                    : "text-foreground-secondary"
                                )}
                              >
                                {item.description}
                              </div>
                            )}
                          </div>
                          {item.shortcut && (
                            <div className="flex items-center gap-1">
                              {item.shortcut.map((key, i) => (
                                <kbd
                                  key={i}
                                  className={cn(
                                    "px-1.5 py-0.5 text-xs rounded",
                                    isSelected
                                      ? "bg-white/20 text-white"
                                      : "bg-background-tertiary text-foreground-muted"
                                  )}
                                >
                                  {key}
                                </kbd>
                              ))}
                            </div>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-4 py-2 border-t border-border-light text-xs text-foreground-muted">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <kbd className="px-1 py-0.5 bg-background-tertiary rounded">↑↓</kbd>
                  navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1 py-0.5 bg-background-tertiary rounded">↵</kbd>
                  select
                </span>
              </div>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-background-tertiary rounded">⌘</kbd>
                <kbd className="px-1 py-0.5 bg-background-tertiary rounded">K</kbd>
                toggle
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default CommandPaletteProvider;
