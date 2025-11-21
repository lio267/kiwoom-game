"use client";

import { createContext, useContext } from "react";
import { cn } from "@/lib/utils";

type Size = "default" | "sm";

type ToggleGroupContextValue = {
  value: string;
  onValueChange: (value: string) => void;
  size: Size;
};

const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(null);

type ToggleGroupProps = {
  value: string;
  onValueChange: (value: string) => void;
  size?: Size;
  className?: string;
  children: React.ReactNode;
};

export function ToggleGroup({
  value,
  onValueChange,
  size = "default",
  className,
  children,
}: ToggleGroupProps) {
  return (
    <ToggleGroupContext.Provider value={{ value, onValueChange, size }}>
      <div
        role="group"
        className={cn(
          "inline-flex rounded-full border border-zinc-200 bg-white/80 p-1 shadow-inner dark:border-zinc-700 dark:bg-zinc-900/60",
          className
        )}
      >
        {children}
      </div>
    </ToggleGroupContext.Provider>
  );
}

type ToggleGroupItemProps = {
  value: string;
  children: React.ReactNode;
  disabled?: boolean;
  className?: string;
};

export function ToggleGroupItem({
  value,
  children,
  disabled,
  className,
}: ToggleGroupItemProps) {
  const ctx = useContext(ToggleGroupContext);
  if (!ctx) {
    throw new Error("ToggleGroupItem must be used within ToggleGroup");
  }

  const isActive = ctx.value === value;
  const sizeClass =
    ctx.size === "sm" ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm";

  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={isActive}
      onClick={() => ctx.onValueChange(value)}
      className={cn(
        "rounded-full font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400",
        isActive
          ? "bg-zinc-900 text-white shadow dark:bg-white dark:text-zinc-900"
          : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white",
        sizeClass,
        className
      )}
    >
      {children}
    </button>
  );
}
