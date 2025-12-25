import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        // 라이트 모드
        "flex h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5",
        "text-base text-slate-800",
        "placeholder:text-slate-400",
        "focus:border-[#3182F6] focus:ring-2 focus:ring-blue-500/20 focus:outline-none",
        "transition-all duration-200",
        "disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-slate-50",
        // 다크 모드 - 명확한 테두리와 밝은 텍스트
        "dark:border-border dark:bg-secondary dark:text-foreground",
        "dark:placeholder:text-muted-foreground",
        "dark:focus:border-primary dark:focus:ring-primary/20",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
