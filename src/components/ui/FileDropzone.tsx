"use client";

import { useState, useRef, useCallback } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export interface FileDropzoneProps {
  onFilesSelected: (files: File[]) => void;
  accept?: string;
  maxSize?: number;
  maxFiles?: number;
  disabled?: boolean;
  className?: string;
  label?: string;
  description?: string;
}

export function FileDropzone({
  onFilesSelected,
  accept = ".pdf,.doc,.docx,.xls,.xlsx",
  maxSize = 25 * 1024 * 1024, // 25MB default
  maxFiles = 10,
  disabled = false,
  className,
  label,
  description,
}: FileDropzoneProps) {
  const t = useTranslations("components");
  const resolvedLabel = label || t("dragDropLabel");
  const resolvedDescription = description || t("dragDropDesc");
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateFiles = useCallback(
    (files: FileList | File[]): { valid: File[]; errors: string[] } => {
      const valid: File[] = [];
      const errors: string[] = [];
      const fileArray = Array.from(files);

      if (fileArray.length > maxFiles) {
        errors.push(t("maxFilesAllowed", { count: maxFiles }));
        return { valid: [], errors };
      }

      const acceptedTypes = accept
        .split(",")
        .map((t) => t.trim().toLowerCase());

      for (const file of fileArray) {
        const ext = "." + file.name.split(".").pop()?.toLowerCase();

        if (!acceptedTypes.includes(ext) && !acceptedTypes.includes(file.type)) {
          errors.push(t("invalidFileType", { name: file.name }));
          continue;
        }

        if (file.size > maxSize) {
          errors.push(t("fileTooLarge", { name: file.name, size: Math.round(maxSize / 1024 / 1024) }));
          continue;
        }

        valid.push(file);
      }

      return { valid, errors };
    },
    [accept, maxSize, maxFiles]
  );

  const handleFiles = useCallback(
    (files: FileList | File[]) => {
      setError(null);
      const { valid, errors } = validateFiles(files);

      if (errors.length > 0) {
        setError(errors.join(", "));
      }

      if (valid.length > 0) {
        onFilesSelected(valid);
      }
    },
    [validateFiles, onFilesSelected]
  );

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragActive(true);
    }
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragActive(false);

      if (disabled) return;

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleFiles(e.dataTransfer.files);
      }
    },
    [disabled, handleFiles]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        handleFiles(e.target.files);
        // Reset input so same file can be selected again
        e.target.value = "";
      }
    },
    [handleFiles]
  );

  const handleClick = useCallback(() => {
    if (!disabled) {
      inputRef.current?.click();
    }
  }, [disabled]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleClick();
      }
    },
    [handleClick]
  );

  return (
    <div className={cn("w-full", className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        aria-disabled={disabled}
        aria-label={resolvedLabel}
        className={cn(
          "w-full border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          isDragActive
            ? "border-accent bg-accent/5"
            : "border-border-light hover:border-accent/50",
          disabled && "opacity-50 cursor-not-allowed",
          error && "border-danger"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept}
          onChange={handleChange}
          className="hidden"
          disabled={disabled}
          aria-hidden="true"
        />

        <span
          className={cn(
            "material-symbols-outlined text-[40px] mb-3 block transition-colors",
            isDragActive ? "text-accent" : "text-foreground-muted"
          )}
          aria-hidden="true"
        >
          {isDragActive ? "file_download" : "cloud_upload"}
        </span>

        <p className={cn("text-foreground mb-1", isDragActive && "text-accent")}>
          {isDragActive ? t("dropFilesHere") : resolvedLabel}
        </p>

        <p className="text-sm text-foreground-muted">{resolvedDescription}</p>
      </div>

      {error && (
        <p className="mt-2 text-sm text-danger flex items-center gap-1" role="alert">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            error
          </span>
          {error}
        </p>
      )}
    </div>
  );
}
