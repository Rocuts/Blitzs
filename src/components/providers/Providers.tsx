"use client";

import { ReactNode } from "react";
import { ToastProvider, CommandPaletteProvider } from "@/components/ui";
import { AuthProvider } from "./AuthProvider";
import { LanguageProvider } from "./LanguageProvider";
import { ThemeProvider } from "./ThemeProvider";

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <CommandPaletteProvider>
            <ToastProvider>{children}</ToastProvider>
          </CommandPaletteProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
