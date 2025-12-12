"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionCardProps = {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  padding?: "sm" | "md" | "lg";
  titleSpacing?: "tight" | "normal" | "relaxed";
  shadow?: "none" | "soft" | "heavy";
  radius?: "md" | "lg" | "xl";
  icon?: ReactNode;
  gradient?: "indigo" | "emerald" | "violet" | "amber" | "none";
  hover?: boolean;
  /** 특별 강조 카드 (MY 종목 등) */
  featured?: boolean;
};

const paddingMap: Record<NonNullable<SectionCardProps["padding"]>, string> = {
  sm: "p-5 sm:p-6",
  md: "p-6 sm:p-7",
  lg: "p-6 sm:p-8",
};

const headerSpacingMap: Record<
  NonNullable<SectionCardProps["titleSpacing"]>,
  string
> = {
  tight: "mb-5 gap-1.5",
  normal: "mb-6 gap-2",
  relaxed: "mb-8 gap-3",
};

const radiusMap: Record<NonNullable<SectionCardProps["radius"]>, string> = {
  md: "rounded-xl",
  lg: "rounded-2xl",
  xl: "rounded-3xl",
};

const shadowMap: Record<NonNullable<SectionCardProps["shadow"]>, string> = {
  none: "",
  soft: "shadow-sm",
  heavy: "shadow-lg shadow-black/5 dark:shadow-black/40",
};

const iconColorMap: Record<string, string> = {
  indigo: "bg-[#3182F6] shadow-blue-500/20",
  emerald: "bg-emerald-500 shadow-emerald-500/20",
  violet: "bg-[#3182F6] shadow-blue-500/20",
  amber: "bg-amber-500 shadow-amber-500/20",
  none: "bg-slate-500 shadow-slate-500/20",
};

export function SectionCard({
  title,
  description,
  action,
  children,
  className,
  padding = "lg",
  titleSpacing = "normal",
  shadow = "soft",
  radius = "lg",
  icon,
  gradient = "none",
  hover = false,
  featured = false,
}: SectionCardProps) {
  return (
    <section
      className={cn(
        "group relative border bg-white transition-all duration-200",
        "dark:border-zinc-800 dark:bg-zinc-900",
        paddingMap[padding],
        radiusMap[radius],
        shadowMap[shadow],
        hover && "hover:-translate-y-1 hover:shadow-xl hover:border-slate-300 dark:hover:border-zinc-700",
        featured
          ? "border-amber-200 bg-gradient-to-br from-amber-50/80 to-white ring-1 ring-amber-100 dark:from-amber-950/20 dark:to-zinc-900 dark:border-amber-800/50 dark:ring-amber-900/30"
          : "border-slate-200",
        className
      )}
    >
      {(title || description || action) && (
        <header
          className={cn(
            "flex flex-col md:flex-row md:items-center md:justify-between",
            headerSpacingMap[titleSpacing]
          )}
        >
          <div className="flex items-start gap-4">
            {icon && (
              <div
                className={cn(
                  "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-lg",
                  iconColorMap[gradient]
                )}
              >
                {icon}
              </div>
            )}
            <div className="space-y-1.5">
              {title && (
                <h2 className={cn(
                  "font-semibold tracking-tight text-slate-800 dark:text-white",
                  featured ? "text-xl md:text-2xl" : "text-lg sm:text-xl"
                )}>
                  {title}
                </h2>
              )}
              {description && (
                <p className="max-w-prose text-base leading-relaxed text-slate-600 dark:text-zinc-400">
                  {description}
                </p>
              )}
            </div>
          </div>
          {action && (
            <div className="mt-4 flex items-center gap-3 md:mt-0">{action}</div>
          )}
        </header>
      )}
      {children}
    </section>
  );
}
