"use client";

/**
 * 자원 탭 - 골드, HP, 웨이브 제어
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  getGold,
  setGold,
  addGold,
  getHp,
  setHp,
  healHp,
  setMaxHp,
  getWave,
  setWave,
  getPhase,
  endWaveNow,
  startNextWaveNow,
  getMaintenanceCost,
} from "../../adapters/gameAdapter";
import { useCheatStore } from "../../stores/cheatStore";
import { useGameStore } from "@/app/practice/store/useGameStore";

export function ResourcesTab() {
  // 실시간 상태 구독
  const gold = useGameStore((s) => s.gold);
  const coreHp = useGameStore((s) => s.coreHp);
  const maxCoreHp = useGameStore((s) => s.maxCoreHp);
  const wave = useGameStore((s) => s.wave);
  const phase = useGameStore((s) => s.phase);

  const maintenanceDisabled = useCheatStore((s) => s.maintenanceDisabled);
  const setMaintenanceDisabled = useCheatStore((s) => s.setMaintenanceDisabled);

  // 입력 상태
  const [goldInput, setGoldInput] = useState("");
  const [hpInput, setHpInput] = useState("");
  const [maxHpInput, setMaxHpInput] = useState("");
  const [waveInput, setWaveInput] = useState("");

  const maintenanceCost = getMaintenanceCost();

  return (
    <div className="space-y-6">
      {/* 골드 */}
      <div className="p-4 rounded-lg border border-border bg-secondary/30">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-foreground">💰 골드</h3>
          <span className="text-2xl font-bold text-amber-400">{gold}</span>
        </div>

        <div className="flex gap-2 mb-3">
          <Button size="sm" variant="outline" onClick={() => addGold(100)}>
            +100
          </Button>
          <Button size="sm" variant="outline" onClick={() => addGold(1000)}>
            +1000
          </Button>
          <Button size="sm" variant="outline" onClick={() => setGold(99999)}>
            Max
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setGold(0)}
            className="bg-red-500 hover:bg-red-600 text-white border-red-600"
          >
            0
          </Button>
        </div>

        <div className="flex gap-2">
          <Input
            type="number"
            placeholder="골드 입력"
            value={goldInput}
            onChange={(e) => setGoldInput(e.target.value)}
            className="flex-1"
          />
          <Button
            size="sm"
            onClick={() => {
              const val = parseInt(goldInput);
              if (!isNaN(val)) {
                setGold(val);
                setGoldInput("");
              }
            }}
          >
            Set
          </Button>
        </div>
      </div>

      {/* HP */}
      <div className="p-4 rounded-lg border border-border bg-secondary/30">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-foreground">❤️ HP</h3>
          <span className="text-2xl font-bold text-red-400">
            {coreHp} / {maxCoreHp}
          </span>
        </div>

        <div className="flex gap-2 mb-3">
          <Button size="sm" variant="outline" onClick={() => healHp(1)}>
            +1
          </Button>
          <Button size="sm" variant="outline" onClick={() => healHp(5)}>
            +5
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setHp(maxCoreHp)}
          >
            Full
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setHp(1)}
            className="bg-red-500 hover:bg-red-600 text-white border-red-600"
          >
            1 HP
          </Button>
        </div>

        <div className="flex gap-2 mb-2">
          <Input
            type="number"
            placeholder="현재 HP"
            value={hpInput}
            onChange={(e) => setHpInput(e.target.value)}
            className="flex-1"
          />
          <Input
            type="number"
            placeholder="최대 HP"
            value={maxHpInput}
            onChange={(e) => setMaxHpInput(e.target.value)}
            className="flex-1"
          />
          <Button
            size="sm"
            onClick={() => {
              const current = parseInt(hpInput);
              const max = parseInt(maxHpInput);

              if (!isNaN(max) && max > 0) {
                setMaxHp(max);
              }
              if (!isNaN(current)) {
                setHp(current, !isNaN(max) ? max : undefined);
              }

              setHpInput("");
              setMaxHpInput("");
            }}
          >
            Set
          </Button>
        </div>
      </div>

      {/* 웨이브 */}
      <div className="p-4 rounded-lg border border-border bg-secondary/30">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-foreground">🌊 웨이브</h3>
          <div className="text-right">
            <span className="text-2xl font-bold text-blue-400">Wave {wave}</span>
            <span className="text-sm text-muted-foreground ml-2">({phase})</span>
          </div>
        </div>

        <div className="flex gap-2 mb-3">
          <Button
            size="sm"
            variant="outline"
            onClick={endWaveNow}
            disabled={phase !== "combat"}
          >
            웨이브 클리어
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={startNextWaveNow}
            disabled={phase !== "prep"}
          >
            다음 웨이브
          </Button>
        </div>

        <div className="flex gap-2">
          <Input
            type="number"
            placeholder="웨이브 번호"
            value={waveInput}
            onChange={(e) => setWaveInput(e.target.value)}
            className="flex-1"
          />
          <Button
            size="sm"
            onClick={() => {
              const val = parseInt(waveInput);
              if (!isNaN(val) && val >= 0) {
                setWave(val);
                setWaveInput("");
              }
            }}
          >
            Set
          </Button>
        </div>
      </div>

      {/* 유지비 */}
      <div className="p-4 rounded-lg border border-border bg-secondary/30">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-foreground">🔧 유지비</h3>
          <span className="text-lg font-bold text-orange-400">
            {maintenanceCost} G
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Switch
            checked={maintenanceDisabled}
            onCheckedChange={setMaintenanceDisabled}
          />
          <span className="text-sm text-muted-foreground">
            유지비 비활성화 (테스트용)
          </span>
        </div>

        {maintenanceDisabled && (
          <p className="text-xs text-yellow-500 mt-2">
            * 유지비 비활성화가 켜져 있습니다. 실제 게임에 적용하려면
            modifierStore 연동이 필요합니다.
          </p>
        )}
      </div>
    </div>
  );
}
