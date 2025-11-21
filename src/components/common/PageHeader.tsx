import { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
  eyebrow?: string;
};

export function PageHeader({
  title,
  subtitle,
  actions,
  className,
  eyebrow,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 border-b border-zinc-100 pb-6 dark:border-zinc-800",
        "lg:flex-row lg:items-end lg:justify-between",
        className
      )}
    >
      <div className="space-y-3">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400 dark:text-zinc-600">
            {eyebrow}
          </p>
        )}
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-4xl">
            {title}
          </h1>
          {typeof subtitle === "string" ? (
            <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
              {subtitle}
            </p>
          ) : (
            subtitle
          )}
        </div>
      </div>
      {actions && (
        <div className="flex flex-1 items-center justify-start gap-3 lg:justify-end">
          {actions}
        </div>
      )}
    </div>
  );
}
