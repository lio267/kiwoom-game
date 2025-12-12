import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5",
        "text-base text-slate-800",
        "placeholder:text-slate-400",
        "focus:border-[#3182F6] focus:ring-2 focus:ring-blue-500/20 focus:outline-none",
        "transition-all duration-200",
        "disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-slate-50",
        "dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100",
        "dark:placeholder:text-zinc-500",
        "dark:focus:border-blue-400 dark:focus:ring-blue-400/20",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
