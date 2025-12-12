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
  indigo: "from-[#3182F6] to-[#4A9DFF]",
  emerald: "from-emerald-600 to-teal-600",
  violet: "from-[#3182F6] to-[#60A5FA]",
  amber: "from-amber-600 to-orange-600",
  none: "",
};

const eyebrowColorMap = {
  indigo: "bg-blue-50 text-[#3182F6] border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-700",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-300 dark:border-emerald-700",
  violet: "bg-blue-50 text-[#3182F6] border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-700",
  amber: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/50 dark:text-amber-300 dark:border-amber-700",
  none: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700",
};

const bgGradientMap = {
  indigo: "from-blue-50/30 via-white to-slate-50",
  emerald: "from-emerald-50/30 via-white to-slate-50",
  violet: "from-blue-50/30 via-white to-slate-50",
  amber: "from-amber-50/30 via-white to-slate-50",
  none: "from-white to-slate-50",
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
        "relative overflow-hidden rounded-2xl border border-slate-200 p-7 sm:p-9",
        "bg-gradient-to-br",
        bgGradientMap[gradient],
        "dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-900/50",
        className
      )}
    >
      {/* 배경 장식 (토스 스타일 - 미묘한 장식) */}
      <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br from-slate-200/30 to-slate-100/20 blur-3xl" />
      <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-gradient-to-br from-slate-100/20 to-transparent blur-3xl" />

      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-4">
          {eyebrow && (
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-3.5 py-1.5 text-sm font-medium",
                eyebrowColorMap[gradient]
              )}
            >
              {eyebrow}
            </span>
          )}
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl lg:text-4xl heading-shadow">
              {title.includes(" ") ? (
                <>
                  {title.split(" ").slice(0, -1).join(" ")}{" "}
                  <span
                    className={cn(
                      "bg-gradient-to-r bg-clip-text text-transparent",
                      gradientMap[gradient] || "from-[#3182F6] to-[#60A5FA]"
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
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-zinc-400 sm:text-lg">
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
