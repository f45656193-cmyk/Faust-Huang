import { useEffect, useRef, useState } from "react";
import type { GameEffect } from "./game-data";
import { allKeepsakes, displayKeepsake, type KeepsakeContext, type KeepsakeRarity, type KeepsakeRecord } from "./keepsakes";
import { shopItemSpriteStyle } from "./item-sprites";
import { drawerText, supplies, treasureTag } from "./treasure";
import { TreasureIcon } from "./TreasureIcon";

export type ShopItem = {
  id: string;
  name: string;
  price: number;
  category: "补给" | "学习" | "玩具" | "特殊";
  rarity: KeepsakeRarity;
  atlasIndex: number;
  customSpriteIndex?: number | string;
  description: string;
  flavor: string;
  consumable: boolean;
  effects?: GameEffect;
  bonusActionPoints?: number;
  learningBoost?: number;
  purchaseTag?: string;
  effectVisible?: boolean;
};

type Entry = {
  id: string;
  treasure?: string;
  name: string;
  rarity: KeepsakeRarity;
  atlasIndex: number;
  description: string;
  effect?: string;
  week?: number;
  item?: ShopItem;
  count?: number;
};

// An empty coffee cup can still be a souvenir. Only inventory grants a use.
export function deskContents(items: ShopItem[], context: KeepsakeContext, records: Record<string, KeepsakeRecord>) {
  const entries: Entry[] = [];
  const shopRecords = new Map<string, KeepsakeRecord>();
  for (const def of allKeepsakes) {
    const record = records[def.id];
    if (!record) continue;
    if (def.shopItemId) {
      shopRecords.set(def.shopItemId, record);
      continue;
    }
    const display = displayKeepsake(def, context);
    entries.push({ id: def.id, name: display.name, rarity: display.rarity, atlasIndex: def.atlasIndex,
      description: display.description, effect: display.effectText, week: record.acquiredWeek });
  }
  const rank = { gold: 0, purple: 1, blue: 2, green: 3, white: 4 };
  entries.sort((a, b) => rank[a.rarity] - rank[b.rarity] || (a.week ?? 0) - (b.week ?? 0) || a.atlasIndex - b.atlasIndex);
  const purchases: Entry[] = [];
  for (const item of items) {
    const count = context.inventory[item.id] ?? 0;
    const record = shopRecords.get(item.id);
    if (!count && !record && !context.actionCounts["shop:" + item.id]) continue;
    const prefix = "tag-week:shop:" + item.id + ":";
    const purchased = context.storyTags.find(tag => tag.startsWith(prefix));
    purchases.push({
      id: "shop-" + item.id, name: item.name, rarity: item.rarity, atlasIndex: item.atlasIndex, item, count,
      description: item.flavor, effect: item.effectVisible ? item.description : undefined,
      week: record?.acquiredWeek ?? (purchased ? Number(purchased.slice(prefix.length)) || undefined : undefined),
    });
  }
  for (const [key, found] of Object.entries(supplies)) {
    if (!context.storyTags.includes(treasureTag + key) || context.storyTags.includes("treasure:gone:" + key)) continue;
    entries.push({ id: treasureTag + key, name: found.name, treasure: key,
      rarity: ["dictionary", "faust", "butterfly", "essays", "racket"].includes(key) ? "purple" : "green",
      atlasIndex: 0, description: drawerText(key, context.storyTags),
      week: Number(context.storyTags.find(t => t.startsWith("tag-week:" + treasureTag + key + ":"))?.split(":").at(-1)) || undefined });
  }
  return purchases.concat(entries);
}

function icon(entry: Entry) {
  return shopItemSpriteStyle(entry.atlasIndex, entry.item?.customSpriteIndex);
}

export function DeskDrawer({ entries, initialId, onClose, onUse, itemUseBlockReason }: {
  entries: Entry[];
  initialId: string | null;
  onClose: () => void;
  onUse?: (item: ShopItem) => string | undefined;
  itemUseBlockReason: (item: ShopItem) => string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [chosen, setChosen] = useState(initialId);
  const [notice, setNotice] = useState("");
  const [group, setGroup] = useState("全部");
  const visible = entries.filter(row => group === "全部" || (group === "小卖部" ? row.item : !row.item));
  const entry = visible.find(row => row.id === chosen) ?? visible[0];
  const item = entry?.item;
  const blocked = item && itemUseBlockReason(item);
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    element.querySelector(".keepsake-slot.selected")?.scrollIntoView({ block: "nearest" });
    return () => element.close();
  }, []);

  return (
    <dialog className="keepsake-modal" aria-label="书桌抽屉" ref={dialog} onCancel={onClose}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <header>
        <h2>书桌抽屉</h2>
        <nav aria-label="抽屉分类">
          {["全部", "小卖部", "纪念物"].map(key => (
            <button key={key} aria-pressed={group === key}
              onClick={() => { setGroup(key); setNotice(""); setChosen(null); }}>{key}</button>
          ))}
        </nav>
        <button onClick={onClose} aria-label="关闭书桌抽屉">×</button>
      </header>
      <div className="keepsake-modal-body">
        <div className="keepsake-drawer-grid" key={group}>
          {visible.map(row => (
            <button key={row.id} className={`keepsake-slot rarity-${row.rarity} ${entry === row ? "selected" : ""}`}
              aria-pressed={entry === row} aria-label={row.name} data-product={row.item?.id}
              title={row.name} onClick={() => { setChosen(row.id); setNotice(""); }}>
              {row.treasure ? <TreasureIcon item={row.treasure} size={44} /> :
                <span className="item-sprite" style={icon(row)} aria-hidden="true" />}
              {row.item?.consumable && <small>{row.count ? "×" + row.count : "已用完"}</small>}
            </button>
          ))}
        </div>
        <aside className="keepsake-detail">
          {entry ? (
            <>
              {entry.treasure ? <TreasureIcon item={entry.treasure} size={96} /> :
                <span key={entry.id} className={`item-sprite large rarity-${entry.rarity}`} style={icon(entry)} aria-hidden="true" />}
              <h3>{entry.name}</h3>
              {entry.week && <em>第 {entry.week} 周{item ? "购入" : "获得"}</em>}
              <p>{entry.description}</p>
              {entry.effect && <div className="keepsake-effect">{entry.effect}</div>}
              {item?.consumable && onUse && Boolean(entry.count) && (
                <button className="drawer-use" disabled={Boolean(blocked)}
                  onClick={() => setNotice(onUse(item) ?? "")}>{blocked || "使用"}</button>
              )}
              <output>{notice}</output>
            </>
          ) : <p>{group === "小卖部" ? "还没买过东西。" : "这一格还是空的。"}</p>}
        </aside>
      </div>
    </dialog>
  );
}
