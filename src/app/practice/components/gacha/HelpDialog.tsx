"use client";

/**
 * 게임 도움말 다이얼로그
 * ? 또는 H 키로 열기
 */

import { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface HelpDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

// 아코디언 섹션 데이터
const HELP_SECTIONS = [
  {
    id: "basics",
    title: "기본 규칙",
    content: `
• 적(리스크)이 경로를 따라 코어로 이동합니다
• 타워(자산)를 배치해 적을 처치하세요
• 스틱맨을 소환해 근접 전투도 가능!
• 전략 카드를 장착해 효과를 강화하세요
• 적이 코어에 도달하면 HP가 감소합니다
• HP가 0이 되면 게임 오버
    `.trim(),
  },
  {
    id: "towers",
    title: "자산 종류",
    content: `
🔵 안정형 자산 (60골드)
  - 변동성/악재에 강함
  - 기회비용에 약함
  - 유지비: 8/웨이브

🟢 성장형 자산 (80골드)
  - 균형잡힌 성능
  - 레벨업 효과 좋음
  - 유지비: 5/웨이브

🟠 기회추구 자산 (100골드)
  - 고데미지, 기회비용 특효
  - 변동성에 취약
  - 유지비: 3/웨이브
    `.trim(),
  },
  {
    id: "stickman",
    title: "스틱맨",
    content: `
⚔️ 스틱맨 근접 유닛

• 전투 중 소환 버튼으로 배치
• 경로 위에서 자동으로 전진
• 적을 만나면 근접 공격 (칼 휘두르기)
• 체력이 있어 적에게 피해를 받음
• 사망 시 20초 쿨다운 후 재소환 가능

업그레이드 (골드로 구매):
• Lv.1: 기본 (100HP, 25DMG)
• Lv.2: 수련병 (+30HP, +10DMG)
• Lv.3: 전사 (+70HP, +25DMG)
• Lv.4: 영웅 (+150HP, +50DMG)
    `.trim(),
  },
  {
    id: "cards",
    title: "전략 카드",
    content: `
🃏 카드 시스템

• 가챠로 전략 카드를 획득
• 최대 5장까지 장착 가능
• 장착 즉시 패시브 효과 적용

카드 효과 예시:
• 타워 공격력/속도/사거리 증가
• 적 이동속도 감소
• 골드 보상 증가
• 유지비 감소
• 스틱맨 강화

중복 카드 → 조각으로 레벨업 (1~5)
등급: C(50%) / B(30%) / A(15%) / S(4%) / SS(1%)
    `.trim(),
  },
  {
    id: "enemies",
    title: "리스크 종류",
    content: `
🔴 변동성: 빠르고 많이 옴
⚫ 악재: 느리지만 단단함
🟡 기회비용: 놓치면 골드를 훔쳐감!
🟣 과열: 강력한 보스급 리스크
    `.trim(),
  },
  {
    id: "maintenance",
    title: "유지비 시스템",
    content: `
• 11웨이브부터 유지비가 적용됩니다
• 유지비 = (타워 × 4) + 시장 배율
• 카드 효과로 유지비 감소 가능

⚠️ 유지비 부족 시:
• 보유 골드 전액 소진
• 미납금 ÷ 10 = HP 데미지 (최소 1)
• 모든 타워가 약화됨 (데미지 -25%)
    `.trim(),
  },
  {
    id: "market",
    title: "시장 상황",
    content: `
🟢 상승장: 골드 보상 증가
⚫ 횡보장: 평범한 상황
🔴 하락장: 변동성 폭풍, 보상 감소
🟡 유동성 위축: 유지비 급증!
🟣 과열 국면: 보스 등장
    `.trim(),
  },
  {
    id: "tips",
    title: "공략 팁",
    content: `
1. 초반에는 안정형 타워로 방어 구축
2. 스틱맨으로 기회비용 적 견제
3. 카드 효과를 적극 활용하세요
4. 상성을 고려해 타워 배치
5. 유동성 위축 전 현금 확보
6. 11웨이브 전에 골드 비축 권장
7. 스틱맨이 죽어도 20초 후 재소환!
    `.trim(),
  },
];

function AccordionItem({
  id,
  title,
  content,
  isOpen,
  onToggle,
}: {
  id: string;
  title: string;
  content: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border-b border-border last:border-b-0">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between py-3 px-1 text-left hover:bg-secondary/30 transition-colors"
      >
        <span className="font-medium text-foreground">{title}</span>
        <span
          className={cn(
            "text-muted-foreground transition-transform",
            isOpen && "rotate-180"
          )}
        >
          ▼
        </span>
      </button>
      <div
        className={cn(
          "overflow-hidden transition-all duration-200",
          isOpen ? "max-h-96 pb-3" : "max-h-0"
        )}
      >
        <pre className="text-sm text-muted-foreground whitespace-pre-wrap px-1 font-sans">
          {content}
        </pre>
      </div>
    </div>
  );
}

export function HelpDialog({ isOpen, onClose }: HelpDialogProps) {
  const [openSection, setOpenSection] = useState<string>("basics");

  const handleToggle = useCallback((id: string) => {
    setOpenSection((prev) => (prev === id ? "" : id));
  }, []);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>게임 도움말</DialogTitle>
          <DialogDescription>
            Portfolio Defense 게임 가이드
          </DialogDescription>
        </DialogHeader>

        <DialogClose>
          <span className="sr-only">닫기</span>
        </DialogClose>

        <div className="mt-2 -mx-2 px-2 overflow-y-auto max-h-[55vh]">
          {HELP_SECTIONS.map((section) => (
            <AccordionItem
              key={section.id}
              id={section.id}
              title={section.title}
              content={section.content}
              isOpen={openSection === section.id}
              onToggle={() => handleToggle(section.id)}
            />
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-border flex justify-between items-center">
          <p className="text-xs text-muted-foreground">
            단축키: <kbd className="px-1.5 py-0.5 rounded bg-secondary text-foreground">?</kbd> 또는{" "}
            <kbd className="px-1.5 py-0.5 rounded bg-secondary text-foreground">H</kbd>
          </p>
          <Button variant="outline" size="sm" onClick={onClose}>
            닫기
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// 도움말 다이얼로그 훅 (키보드 단축키 처리)
export function useHelpDialog() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 입력 필드에서는 동작 안 함
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      // ? 또는 H 키로 토글
      if (e.key === "?" || e.key === "h" || e.key === "H") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return {
    isOpen,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    toggle: () => setIsOpen((prev) => !prev),
  };
}
