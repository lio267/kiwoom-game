"use client";

/**
 * 모디파이어 탭 - 치트 모디파이어 제어
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCheatStore } from "../../stores/cheatStore";
import type { CheatModifiers } from "../../types";
import { DEFAULT_CHEAT_MODIFIERS } from "../../types";
import { getCurrentModifiers } from "@/lib/strategy-cards/stores/cardStore";

interface ModifierRowProps {
  label: string;
  description: string;
  modKey: keyof CheatModifiers;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  onChange: (key: keyof CheatModifiers, value: number) => void;
}

function ModifierRow({
  label,
  description,
  modKey,
  value,
  min = 0,
  max = 5,
  step = 0.1,
  unit = "x",
  onChange,
}: ModifierRowProps) {
  const [inputValue, setInputValue] = useState(value.toString());

  const handleChange = (newValue: number) => {
    const clamped = Math.max(min, Math.min(max, newValue));
    onChange(modKey, clamped);
    setInputValue(clamped.toString());
  };

  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-border">
      <div className="flex-1">
        <p className="font-medium text-sm">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => handleChange(value - step)}
          className="w-8 h-8 p-0"
        >
          -
        </Button>
        <Input
          type="number"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            const parsed = parseFloat(e.target.value);
            if (!isNaN(parsed)) {
              onChange(modKey, parsed);
            }
          }}
          className="w-20 text-center"
          step={step}
          min={min}
          max={max}
        />
        <span className="text-sm text-muted-foreground w-6">{unit}</span>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => handleChange(value + step)}
          className="w-8 h-8 p-0"
        >
          +
        </Button>
      </div>
    </div>
  );
}

export function ModifiersTab() {
  const cheatModifiers = useCheatStore((s) => s.modifiers);
  const setCheatModifier = useCheatStore((s) => s.setModifier);
  const resetCheatModifiers = useCheatStore((s) => s.resetModifiers);

  // 카드 모디파이어 (읽기 전용)
  const cardModifiers = getCurrentModifiers();

  const handleChange = (key: keyof CheatModifiers, value: number) => {
    setCheatModifier(key, value);
  };

  return (
    <div className="space-y-4">
      {/* 치트 모디파이어 */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">치트 모디파이어</h3>
        <Button size="sm" variant="outline" onClick={resetCheatModifiers}>
          초기화
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        * 1.0 = 100% (기본값). 1.5 = 150%, 0.5 = 50%
      </p>

      <div className="space-y-2">
        <ModifierRow
          label="타워 공격력"
          description="타워 데미지 배율"
          modKey="towerDamagePct"
          value={cheatModifiers.towerDamagePct}
          min={0.1}
          max={10}
          step={0.1}
          onChange={handleChange}
        />
        <ModifierRow
          label="타워 공격속도"
          description="타워 발사 속도 배율"
          modKey="towerAttackSpeedPct"
          value={cheatModifiers.towerAttackSpeedPct}
          min={0.1}
          max={5}
          step={0.1}
          onChange={handleChange}
        />
        <ModifierRow
          label="타워 사거리"
          description="타워 범위 배율"
          modKey="towerRangePct"
          value={cheatModifiers.towerRangePct}
          min={0.5}
          max={5}
          step={0.1}
          onChange={handleChange}
        />
        <ModifierRow
          label="골드 보상"
          description="적 처치 시 골드 배율"
          modKey="goldRewardPct"
          value={cheatModifiers.goldRewardPct}
          min={0}
          max={10}
          step={0.1}
          onChange={handleChange}
        />
        <ModifierRow
          label="적 이동속도"
          description="적 이동 속도 배율 (낮을수록 느림)"
          modKey="enemySpeedPct"
          value={cheatModifiers.enemySpeedPct}
          min={0.1}
          max={3}
          step={0.1}
          onChange={handleChange}
        />
        <ModifierRow
          label="유지비 배율"
          description="유지비 곱연산"
          modKey="maintenanceCostMultiplier"
          value={cheatModifiers.maintenanceCostMultiplier}
          min={0}
          max={5}
          step={0.1}
          onChange={handleChange}
        />
        <ModifierRow
          label="유지비 고정 증감"
          description="유지비 가산/감산"
          modKey="maintenanceCostFlatDelta"
          value={cheatModifiers.maintenanceCostFlatDelta}
          min={-100}
          max={100}
          step={5}
          unit=""
          onChange={handleChange}
        />
        <ModifierRow
          label="스틱맨 공격력"
          description="스틱맨 데미지 배율"
          modKey="stickmanDamagePct"
          value={cheatModifiers.stickmanDamagePct}
          min={0.1}
          max={10}
          step={0.1}
          onChange={handleChange}
        />
        <ModifierRow
          label="스틱맨 체력"
          description="스틱맨 HP 배율"
          modKey="stickmanHpPct"
          value={cheatModifiers.stickmanHpPct}
          min={0.1}
          max={10}
          step={0.1}
          onChange={handleChange}
        />
        <ModifierRow
          label="스틱맨 쿨다운"
          description="스틱맨 소환 쿨다운 배율 (낮을수록 빠름)"
          modKey="stickmanCooldownPct"
          value={cheatModifiers.stickmanCooldownPct}
          min={0.1}
          max={3}
          step={0.1}
          onChange={handleChange}
        />
      </div>

      {/* 현재 적용 중인 모디파이어 (읽기 전용) */}
      <div className="mt-6">
        <h3 className="font-semibold text-foreground mb-2">
          카드 모디파이어 (읽기 전용)
        </h3>
        <div className="p-3 rounded-lg bg-secondary/30 border border-border overflow-auto max-h-40">
          <pre className="text-xs text-muted-foreground whitespace-pre-wrap">
            {JSON.stringify(cardModifiers, null, 2)}
          </pre>
        </div>
      </div>

      {/* 통합 모디파이어 설명 */}
      <div className="p-3 rounded-lg bg-blue-900/20 border border-blue-600/50">
        <p className="text-xs text-blue-300">
          * 치트 모디파이어는 카드 효과와 별개로 적용됩니다.
          <br />
          * 실제 게임 로직에 반영하려면 modifierStore 연동이 필요합니다.
          <br />
          * 현재는 UI에서만 값을 조정하는 형태입니다.
        </p>
      </div>
    </div>
  );
}
