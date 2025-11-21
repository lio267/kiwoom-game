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
};

const paddingMap: Record<NonNullable<SectionCardProps["padding"]>, string> = {
  sm: "p-4 sm:p-5",
  md: "p-6 sm:p-7",
  lg: "p-6 sm:p-8 lg:p-10",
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
  md: "rounded-2xl",
  lg: "rounded-[28px]",
  xl: "rounded-[32px]",
};

const shadowMap: Record<NonNullable<SectionCardProps["shadow"]>, string> = {
  none: "",
  soft: "shadow-sm",
  heavy: "shadow-lg shadow-black/5 dark:shadow-black/40",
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
}: SectionCardProps) {
  return (
    <section
      className={cn(
        "border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900",
        paddingMap[padding],
        radiusMap[radius],
        shadowMap[shadow],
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
          <div className="space-y-1">
            {title && (
              <h2 className="text-xl font-semibold text-zinc-950 dark:text-zinc-50">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {description}
              </p>
            )}
          </div>
          {action && (
            <div className="mt-3 flex items-center gap-2 md:mt-0">{action}</div>
          )}
        </header>
      )}
      {children}
    </section>
  );
}
