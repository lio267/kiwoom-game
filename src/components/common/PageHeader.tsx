import { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  className?: string;
  eyebrow?: string;
  gradient?: "indigo" | "emerald" | "violet" | "amber" | "none";
};

const gradientMap = {
  indigo: "from-indigo-600 to-violet-600",
  emerald: "from-emerald-600 to-teal-600",
  violet: "from-violet-600 to-purple-600",
  amber: "from-amber-600 to-orange-600",
  none: "",
};

const eyebrowColorMap = {
  indigo: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300",
  emerald: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
  violet: "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300",
  amber: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
  none: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

export function PageHeader({
  title,
  subtitle,
  actions,
  className,
  eyebrow,
  gradient = "indigo",
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-gradient-to-br from-white to-zinc-50 p-6 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-900/50 sm:p-8",
        className
      )}
    >
      {/* 배경 장식 */}
      <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-gradient-to-br from-indigo-500/10 to-violet-500/10 blur-3xl" />
      <div className="absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-gradient-to-br from-indigo-500/5 to-transparent blur-3xl" />

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-4">
          {eyebrow && (
            <span
              className={cn(
                "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
                eyebrowColorMap[gradient]
              )}
            >
              {eyebrow}
            </span>
          )}
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-3xl lg:text-4xl">
              {title.includes(" ") ? (
                <>
                  {title.split(" ").slice(0, -1).join(" ")}{" "}
                  <span
                    className={cn(
                      "bg-gradient-to-r bg-clip-text text-transparent",
                      gradientMap[gradient] || "from-indigo-600 to-violet-600"
                    )}
                  >
                    {title.split(" ").slice(-1)}
                  </span>
                </>
              ) : (
                title
              )}
            </h1>
            {typeof subtitle === "string" ? (
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
                {subtitle}
              </p>
            ) : (
              subtitle
            )}
          </div>
        </div>
        {actions && (
          <div className="flex flex-shrink-0 items-center gap-3">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
