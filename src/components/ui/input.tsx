import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm",
        "placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none",
        "disabled:cursor-not-allowed disabled:opacity-60",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50",
        "dark:focus:border-zinc-50",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
