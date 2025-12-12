import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

const buttonVariants = {
  primary:
    "bg-[#3182F6] text-white shadow-sm hover:bg-[#1B64DA] active:bg-[#1558C4] dark:bg-[#3182F6] dark:hover:bg-[#1B64DA]",
  secondary:
    "bg-slate-800 text-white shadow-sm hover:bg-slate-900 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100",
  outline:
    "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 dark:border-zinc-700 dark:bg-transparent dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:border-zinc-600",
  ghost:
    "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white",
  accent:
    "bg-[#3182F6] text-white shadow-sm hover:bg-[#1B64DA] active:bg-[#1558C4]",
} as const;

const buttonSizes = {
  sm: "h-9 px-4 text-sm",
  md: "h-10 px-5 text-sm font-medium",
  lg: "h-12 px-6 text-base font-medium",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof buttonVariants;
  size?: keyof typeof buttonSizes;
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "primary", size = "md", asChild = false, ...props },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-xl font-medium",
          "transition-all duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2",
          "disabled:pointer-events-none disabled:opacity-60",
          buttonVariants[variant],
          buttonSizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
