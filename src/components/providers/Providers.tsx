"use client";

import { ReactNode } from "react";
import { ToastProvider } from "@/components/ui";
import { AuthProvider } from "./AuthProvider";
import { LanguageProvider } from "./LanguageProvider";

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ToastProvider>{children}</ToastProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
