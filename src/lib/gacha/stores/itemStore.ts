/**
 * 아이템 인벤토리 & 장비 관리 스토어
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { OwnedItem, EquippedItem, ItemEffect, Modifier } from "../types";
import { getItemById, ITEMS } from "../data/items";

// ============================================
// 스토어 타입 정의
// ============================================

interface ItemStoreState {
  // 인벤토리
  inventory: OwnedItem[];

  // 장착된 장비 (최대 3개)
  equipped: EquippedItem[];

  // 액션
  addItem: (itemId: string, quantity?: number) => void;
  removeItem: (itemId: string, quantity?: number) => boolean;
  useItem: (itemId: string) => ItemUseResult | null;
  equipItem: (itemId: string, slot: number) => boolean;
  unequipItem: (slot: number) => void;
  buyItem: (
    itemId: string,
    spendGold: (amount: number) => boolean
  ) => boolean;
  getEquipmentModifiers: () => Modifier[];
  getItemQuantity: (itemId: string) => number;
}

export interface ItemUseResult {
  itemId: string;
  effect: ItemEffect;
}

// ============================================
// 스토어 생성
// ============================================

export const useItemStore = create<ItemStoreState>()(
  persist(
    (set, get) => ({
      inventory: [],
      equipped: [],

      addItem: (itemId, quantity = 1) => {
        const { inventory } = get();
        const existingIndex = inventory.findIndex((i) => i.itemId === itemId);

        if (existingIndex >= 0) {
          const newInventory = [...inventory];
          newInventory[existingIndex] = {
            ...newInventory[existingIndex],
            quantity: newInventory[existingIndex].quantity + quantity,
          };
          set({ inventory: newInventory });
        } else {
          set({
            inventory: [...inventory, { itemId, quantity }],
          });
        }
      },

      removeItem: (itemId, quantity = 1) => {
        const { inventory } = get();
        const existingIndex = inventory.findIndex((i) => i.itemId === itemId);

        if (existingIndex < 0) return false;

        const item = inventory[existingIndex];
        if (item.quantity < quantity) return false;

        const newInventory = [...inventory];
        if (item.quantity === quantity) {
          newInventory.splice(existingIndex, 1);
        } else {
          newInventory[existingIndex] = {
            ...item,
            quantity: item.quantity - quantity,
          };
        }

        set({ inventory: newInventory });
        return true;
      },

      useItem: (itemId) => {
        const itemDef = getItemById(itemId);
        if (!itemDef) return null;

        // 소모품만 사용 가능
        if (itemDef.type !== "consumable") return null;

        // 인벤토리에서 제거
        const removed = get().removeItem(itemId, 1);
        if (!removed) return null;

        return {
          itemId,
          effect: itemDef.effect,
        };
      },

      equipItem: (itemId, slot) => {
        if (slot < 0 || slot > 2) return false;

        const { inventory, equipped } = get();
        const itemDef = getItemById(itemId);
        if (!itemDef || itemDef.type !== "equipment") return false;

        // 인벤토리에 있는지 확인
        const inInventory = inventory.some(
          (i) => i.itemId === itemId && i.quantity > 0
        );
        if (!inInventory) return false;

        // 이미 장착 중인지 확인
        const alreadyEquipped = equipped.some((e) => e.itemId === itemId);
        if (alreadyEquipped) return false;

        // 해당 슬롯에 다른 장비가 있으면 해제
        const newEquipped = equipped.filter((e) => e.slot !== slot);
        newEquipped.push({ itemId, slot });

        set({ equipped: newEquipped });
        return true;
      },

      unequipItem: (slot) => {
        const { equipped } = get();
        set({
          equipped: equipped.filter((e) => e.slot !== slot),
        });
      },

      buyItem: (itemId, spendGold) => {
        const itemDef = getItemById(itemId);
        if (!itemDef) return false;

        if (!spendGold(itemDef.price)) return false;

        get().addItem(itemId, 1);
        return true;
      },

      getEquipmentModifiers: () => {
        const { equipped } = get();
        const modifiers: Modifier[] = [];

        for (const equip of equipped) {
          const itemDef = getItemById(equip.itemId);
          if (itemDef && itemDef.effect.type === "modifier") {
            modifiers.push(...itemDef.effect.modifiers);
          }
        }

        return modifiers;
      },

      getItemQuantity: (itemId) => {
        const { inventory } = get();
        const item = inventory.find((i) => i.itemId === itemId);
        return item?.quantity ?? 0;
      },
    }),
    {
      name: "item-inventory-storage",
      version: 1,
    }
  )
);
