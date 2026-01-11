"use client";

import { cn } from "@/lib/utils";

/**
 * Type-safe column definition for DataTable
 * @template T - The row data type
 * @template K - The key type, must be a valid path in T
 */
export interface Column<T, K extends string = string> {
  /** The key path to access data (supports dot notation for nested properties) */
  key: K;
  /** Column header text */
  header: string;
  /** Optional fixed width */
  width?: string;
  /** Text alignment */
  align?: "left" | "center" | "right";
  /**
   * Custom render function
   * @param value - The value at the key path (typed based on usage)
   * @param row - The full row data
   */
  render?: (value: unknown, row: T) => React.ReactNode;
}

/**
 * Helper function to create type-safe columns
 * Usage: const columns = createColumns<MyRowType>()([...])
 */
export function createColumns<T>() {
  return <K extends string>(columns: Column<T, K>[]): Column<T, K>[] => columns;
}

export interface DataTableProps<T> {
  /** Column definitions */
  columns: Column<T>[];
  /** Array of row data */
  data: T[];
  /** Function to extract unique key from each row */
  getRowKey: (row: T, index: number) => string;
  /** Additional CSS classes */
  className?: string;
  /** Callback when a row is clicked */
  onRowClick?: (row: T) => void;
  /** Message shown when data is empty */
  emptyMessage?: string;
  /** Accessible label for the table */
  ariaLabel?: string;
}

/**
 * Get a nested value from an object using dot notation
 * @example getNestedValue({ a: { b: 1 } }, "a.b") => 1
 */
function getNestedValue<T>(obj: T, path: string): unknown {
  return path.split(".").reduce((acc: unknown, part) => {
    if (acc !== null && acc !== undefined && typeof acc === "object") {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, obj as unknown);
}

/**
 * A type-safe, accessible data table component
 */
export function DataTable<T>({
  columns,
  data,
  getRowKey,
  className,
  onRowClick,
  emptyMessage = "No data available",
  ariaLabel,
}: DataTableProps<T>) {
  const isClickable = !!onRowClick;

  const handleRowKeyDown = (
    event: React.KeyboardEvent<HTMLTableRowElement>,
    row: T
  ) => {
    if (onRowClick && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onRowClick(row);
    }
  };

  return (
    <div className={cn("overflow-x-auto", className)}>
      <table
        className="w-full"
        role="table"
        aria-label={ariaLabel}
      >
        <thead>
          <tr className="border-b border-border-light" role="row">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                role="columnheader"
                className={cn(
                  "px-4 py-3 text-left text-xs font-medium text-foreground-muted uppercase tracking-wider",
                  column.align === "center" && "text-center",
                  column.align === "right" && "text-right"
                )}
                style={{ width: column.width }}
                aria-label={column.header}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-light">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-8 text-center text-foreground-muted"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => {
              const rowKey = getRowKey(row, rowIndex);
              return (
                <tr
                  key={rowKey}
                  onClick={isClickable ? () => onRowClick(row) : undefined}
                  onKeyDown={isClickable ? (e) => handleRowKeyDown(e, row) : undefined}
                  tabIndex={isClickable ? 0 : undefined}
                  role={isClickable ? "button" : undefined}
                  aria-label={isClickable ? `Select row ${rowIndex + 1}` : undefined}
                  className={cn(
                    "transition-colors",
                    isClickable && "cursor-pointer hover:bg-background-tertiary focus:outline-none focus:ring-2 focus:ring-accent focus:ring-inset"
                  )}
                >
                  {columns.map((column) => {
                    const value = getNestedValue(row, column.key);
                    const cellKey = `${rowKey}-${column.key}`;
                    return (
                      <td
                        key={cellKey}
                        className={cn(
                          "px-4 py-4 text-sm text-foreground",
                          column.align === "center" && "text-center",
                          column.align === "right" && "text-right"
                        )}
                      >
                        {column.render
                          ? column.render(value, row)
                          : String(value ?? "-")}
                      </td>
                    );
                  })}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
