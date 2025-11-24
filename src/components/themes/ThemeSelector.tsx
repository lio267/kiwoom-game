"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import type { Theme } from "@/data/themes";

type ThemeSelectorProps = {
  selectedThemeId: string | null;
  onSelectTheme: (themeId: string) => void;
};

export function ThemeSelector({ selectedThemeId, onSelectTheme }: ThemeSelectorProps) {
  const { data: themes = [], isLoading } = useQuery<Theme[]>({
    queryKey: ["themes"],
    queryFn: async () => {
      const res = await fetch("/api/themes");
      if (!res.ok) throw new Error("Failed to fetch themes");
      return res.json();
    },
  });

  if (isLoading) {
    return <div className="text-sm text-zinc-500">테마를 불러오는 중...</div>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {themes.map((theme) => (
        <Button
          key={theme.id}
          variant={selectedThemeId === theme.id ? "primary" : "outline"}
          onClick={() => onSelectTheme(theme.id)}
          size="sm"
        >
          {theme.name}
        </Button>
      ))}
    </div>
  );
}
