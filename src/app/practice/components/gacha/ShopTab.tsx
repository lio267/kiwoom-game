"use client";

/**
 * 상점 탭 - 아이템 구매 및 인벤토리 관리
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useItemStore, ITEMS, getItemById, type ItemRarity } from "@/lib/gacha";

const RARITY_COLORS: Record<ItemRarity, string> = {
  common: "border-gray-500/30 bg-gray-500/10",
  uncommon: "border-green-500/30 bg-green-500/10",
  rare: "border-blue-500/30 bg-blue-500/10",
  epic: "border-purple-500/30 bg-purple-500/10",
};

const RARITY_TEXT: Record<ItemRarity, string> = {
  common: "일반",
  uncommon: "고급",
  rare: "희귀",
  epic: "영웅",
};

interface ShopTabProps {
  gold: number;
  onSpendGold: (amount: number) => boolean;
  onAddGold: (amount: number) => void;
}

export function ShopTab({ gold, onSpendGold, onAddGold }: ShopTabProps) {
  const [tab, setTab] = useState<"shop" | "inventory">("shop");
  const inventory = useItemStore((s) => s.inventory);
  const equipped = useItemStore((s) => s.equipped);
  const buyItem = useItemStore((s) => s.buyItem);
  const useItem = useItemStore((s) => s.useItem);
  const equipItem = useItemStore((s) => s.equipItem);
  const unequipItem = useItemStore((s) => s.unequipItem);
  const getItemQuantity = useItemStore((s) => s.getItemQuantity);

  const handleBuy = (itemId: string) => {
    buyItem(itemId, onSpendGold);
  };

  const handleUse = (itemId: string) => {
    const result = useItem(itemId);
    if (result) {
      // 아이템 효과 처리
      const itemDef = getItemById(itemId);
      if (itemDef && itemDef.effect.type === "instant_heal") {
        // 힐은 게임 스토어에서 처리해야 함
        // 여기서는 이벤트 발생으로 대체
        console.log("Heal used:", itemDef.effect.value);
      } else if (itemDef && itemDef.effect.type === "instant_gold") {
        onAddGold(itemDef.effect.value);
      }
    }
  };

  const handleEquip = (itemId: string, slot: number) => {
    equipItem(itemId, slot);
  };

  return (
    <div className="space-y-3">
      {/* 탭 전환 */}
      <div className="flex gap-2">
        <Button
          variant={tab === "shop" ? "primary" : "outline"}
          size="sm"
          onClick={() => setTab("shop")}
          className="flex-1"
        >
          🛒 상점
        </Button>
        <Button
          variant={tab === "inventory" ? "primary" : "outline"}
          size="sm"
          onClick={() => setTab("inventory")}
          className="flex-1"
        >
          🎒 인벤토리
        </Button>
      </div>

      {tab === "shop" ? (
        <ShopView
          gold={gold}
          onBuy={handleBuy}
          getItemQuantity={getItemQuantity}
        />
      ) : (
        <InventoryView
          inventory={inventory}
          equipped={equipped}
          onUse={handleUse}
          onEquip={handleEquip}
          onUnequip={unequipItem}
        />
      )}
    </div>
  );
}

function ShopView({
  gold,
  onBuy,
  getItemQuantity,
}: {
  gold: number;
  onBuy: (itemId: string) => void;
  getItemQuantity: (itemId: string) => number;
}) {
  const consumables = ITEMS.filter((i) => i.type === "consumable");
  const equipment = ITEMS.filter((i) => i.type === "equipment");

  return (
    <div className="space-y-3">
      {/* 소모품 */}
      <div>
        <p className="text-xs font-bold text-muted-foreground mb-2">소모품</p>
        <div className="grid grid-cols-2 gap-2">
          {consumables.map((item) => (
            <div
              key={item.id}
              className={`rounded-lg border p-2 ${RARITY_COLORS[item.rarity]}`}
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl">{item.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold truncate">{item.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {item.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-amber-400">{item.price}G</span>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 text-xs"
                  disabled={gold < item.price}
                  onClick={() => onBuy(item.id)}
                >
                  구매
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 장비 */}
      <div>
        <p className="text-xs font-bold text-muted-foreground mb-2">장비</p>
        <div className="grid grid-cols-2 gap-2">
          {equipment.map((item) => (
            <div
              key={item.id}
              className={`rounded-lg border p-2 ${RARITY_COLORS[item.rarity]}`}
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl">{item.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold truncate">{item.name}</p>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {item.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-amber-400">{item.price}G</span>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 text-xs"
                  disabled={gold < item.price}
                  onClick={() => onBuy(item.id)}
                >
                  구매
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function InventoryView({
  inventory,
  equipped,
  onUse,
  onEquip,
  onUnequip,
}: {
  inventory: { itemId: string; quantity: number }[];
  equipped: { itemId: string; slot: number }[];
  onUse: (itemId: string) => void;
  onEquip: (itemId: string, slot: number) => void;
  onUnequip: (slot: number) => void;
}) {
  if (inventory.length === 0 && equipped.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p className="text-4xl mb-2">🎒</p>
        <p>인벤토리가 비어있습니다</p>
        <p className="text-sm">상점에서 아이템을 구매하세요!</p>
      </div>
    );
  }

  // 장착 슬롯
  const equipSlots = [0, 1, 2].map((slot) => {
    const eq = equipped.find((e) => e.slot === slot);
    return eq ? getItemById(eq.itemId) : null;
  });

  return (
    <div className="space-y-3">
      {/* 장착 슬롯 */}
      <div>
        <p className="text-xs font-bold text-muted-foreground mb-2">
          장착 중 (최대 3개)
        </p>
        <div className="grid grid-cols-3 gap-2">
          {equipSlots.map((item, i) => (
            <div
              key={i}
              className={`rounded-lg border p-2 text-center
                ${item ? RARITY_COLORS[item.rarity] : "border-dashed border-muted"}
              `}
            >
              {item ? (
                <>
                  <div className="text-2xl">{item.icon}</div>
                  <p className="text-[10px] truncate">{item.name}</p>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-5 text-[10px] mt-1"
                    onClick={() => onUnequip(i)}
                  >
                    해제
                  </Button>
                </>
              ) : (
                <>
                  <div className="text-2xl text-muted-foreground">-</div>
                  <p className="text-[10px] text-muted-foreground">빈 슬롯</p>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 인벤토리 아이템 */}
      <div>
        <p className="text-xs font-bold text-muted-foreground mb-2">보유 아이템</p>
        <div className="space-y-2">
          {inventory.map((inv) => {
            const item = getItemById(inv.itemId);
            if (!item) return null;

            const isEquipped = equipped.some((e) => e.itemId === inv.itemId);
            const emptySlot = [0, 1, 2].find(
              (s) => !equipped.some((e) => e.slot === s)
            );

            return (
              <div
                key={inv.itemId}
                className={`rounded-lg border p-2 flex items-center gap-2
                  ${RARITY_COLORS[item.rarity]}
                `}
              >
                <span className="text-2xl">{item.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold">{item.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  x{inv.quantity}
                </span>
                {item.type === "consumable" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 text-xs"
                    onClick={() => onUse(inv.itemId)}
                  >
                    사용
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 text-xs"
                    disabled={isEquipped || emptySlot === undefined}
                    onClick={() => emptySlot !== undefined && onEquip(inv.itemId, emptySlot)}
                  >
                    {isEquipped ? "장착중" : "장착"}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
