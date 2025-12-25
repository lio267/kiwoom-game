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
  indigo: "bg-blue-500/10 text-[#3182F6] border-blue-500/20 dark:text-blue-400",
  emerald: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400",
  violet: "bg-blue-500/10 text-[#3182F6] border-blue-500/20 dark:text-blue-400",
  amber: "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400",
  none: "bg-secondary text-muted-foreground border-border",
};

const bgGradientMap = {
  indigo: "from-blue-500/5 via-transparent to-transparent",
  emerald: "from-emerald-500/5 via-transparent to-transparent",
  violet: "from-blue-500/5 via-transparent to-transparent",
  amber: "from-amber-500/5 via-transparent to-transparent",
  none: "from-transparent to-transparent",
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
        "relative overflow-hidden rounded-2xl border border-border bg-card p-7 sm:p-9",
        "bg-gradient-to-br",
        bgGradientMap[gradient],
        className
      )}
    >
      {/* 배경 장식 (토스 스타일 - 미묘한 장식) */}
      <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br from-primary/5 to-transparent blur-3xl" />
      <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-gradient-to-br from-primary/5 to-transparent blur-3xl" />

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
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl heading-shadow">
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
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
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
