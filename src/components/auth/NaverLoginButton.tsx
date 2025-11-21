"use client";

import { signIn } from "next-auth/react";
import { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement>;

export function NaverLoginButton({ className, ...props }: Props) {
  const handleClick = () => {
    void signIn("naver", { callbackUrl: "/dashboard" });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "inline-flex w-full items-center justify-center rounded-xl bg-[#03C75A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#02b350] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#03C75A]",
        className
      )}
      {...props}
    >
      네이버로 로그인
    </button>
  );
}
