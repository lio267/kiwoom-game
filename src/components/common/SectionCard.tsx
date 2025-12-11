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
};

const paddingMap: Record<NonNullable<SectionCardProps["padding"]>, string> = {
  sm: "p-4 sm:p-5",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

const headerSpacingMap: Record<
  NonNullable<SectionCardProps["titleSpacing"]>,
  string
> = {
  tight: "mb-4 gap-1",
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
  indigo: "bg-indigo-500 shadow-indigo-500/30",
  emerald: "bg-emerald-500 shadow-emerald-500/30",
  violet: "bg-violet-500 shadow-violet-500/30",
  amber: "bg-amber-500 shadow-amber-500/30",
  none: "bg-zinc-500 shadow-zinc-500/30",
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
}: SectionCardProps) {
  return (
    <section
      className={cn(
        "group relative border border-zinc-200/80 bg-white transition-all dark:border-zinc-800 dark:bg-zinc-900",
        paddingMap[padding],
        radiusMap[radius],
        shadowMap[shadow],
        hover && "hover:-translate-y-0.5 hover:shadow-xl hover:border-zinc-300 dark:hover:border-zinc-700",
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
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-lg",
                  iconColorMap[gradient]
                )}
              >
                {icon}
              </div>
            )}
            <div className="space-y-1">
              {title && (
                <h2 className="text-lg font-semibold text-zinc-900 dark:text-white sm:text-xl">
                  {title}
                </h2>
              )}
              {description && (
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  {description}
                </p>
              )}
            </div>
          </div>
          {action && (
            <div className="mt-4 flex items-center gap-2 md:mt-0">{action}</div>
          )}
        </header>
      )}
      {children}
    </section>
  );
}
