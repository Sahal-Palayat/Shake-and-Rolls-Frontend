import { useState } from 'react';
import type { ComboBuilderProps } from '@/ui/home/ComboBuilder';
import { Fulfillment } from '@/types/enums';
import { cartActions } from '@/features/cart/cartStore';
import { lineKey, newComboRef, type CartLine } from '@/features/cart/cart';
import { useQuote } from '@/features/cart/useQuote';
import { formatPaise } from '@/features/common/format';
import { defaultSelection, groupProblem, type MenuCategory, type MenuItem } from '@/features/menu/menu';
import { showToast } from '@/features/site/toastStore';
import { COMBO } from './content';
import { useServerCombos, type PublicCombo } from './useServerCombos';

/** An item can go in a combo when it is on sale and every required choice has a sensible default (no guessing sizes). */
const isComboReady = (i: MenuItem) => i.isAvailable && i.optionGroups.every((g) => !groupProblem(g, defaultSelection(i)[g.id] ?? []));

type Slot = { id: string; label: string; isOptional: boolean; items: MenuItem[] };
/** `serverId` set = a real combo from the backend: the lines carry it and the server takes the discount off. */
type ComboDef = { id: string; name: string; description?: string; discountPercent: number; serverId?: string; slots: Slot[] };

const capitalize = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Undefined when a required slot has nothing the customer can pick: the server would refuse that combo. */
function fromServer(c: PublicCombo): ComboDef | undefined {
  const all = c.slots.map((s) => ({ id: s.id, label: s.label, isOptional: s.isOptional, items: s.items.filter(isComboReady).slice(0, COMBO.maxOptions) }));
  if (all.some((s) => !s.isOptional && s.items.length === 0)) return undefined;
  const slots = all.filter((s) => s.items.length > 0);
  return slots.length >= 2 ? { id: c.id, name: c.name, description: c.description, discountPercent: c.discountPercent, serverId: c.id, slots } : undefined;
}

/** No combo on the backend yet: build a bundle from the menu categories so the section still works. */
function fromCategories(categories: MenuCategory[], isPreview: boolean): ComboDef | undefined {
  const slots = COMBO.steps.flatMap((st) => {
    const cat = categories.find((c) => st.match.test(c.name));
    const items = cat ? cat.items.filter(isComboReady).slice(0, COMBO.maxOptions) : [];
    return items.length ? [{ id: st.id, label: capitalize(st.noun), isOptional: st.isOptional, items }] : [];
  });
  if (slots.length < 2) return undefined;
  return { id: 'bundle', name: COMBO.title, discountPercent: isPreview ? COMBO.previewDiscountPercent : 0, slots };
}

/** Fixed label used only to price the current picks; a fresh one is made when the combo goes in the cart. */
const QUOTE_REF = 'builder';

/** The combo builder. Items and prices come from the backend menu; the total and the savings are the shop's own quote. */
export function useCombo(categories: MenuCategory[], isPreview: boolean, isMenuLoading: boolean): ComboBuilderProps {
  const server = useServerCombos(!isPreview && !isMenuLoading);
  const serverDefs = server.combos.flatMap((c) => fromServer(c) ?? []);
  const fallback = server.isLoading ? undefined : fromCategories(categories, isPreview);
  const defs: ComboDef[] = serverDefs.length ? serverDefs : fallback ? [fallback] : [];

  const [activeId, setActiveId] = useState<string>();
  const [picks, setPicks] = useState<Record<string, string | null>>({});
  const combo = defs.find((d) => d.id === activeId) ?? defs[0];

  const pickKey = (slot: Slot) => `${combo?.id}:${slot.id}`;
  const selectedOf = (slot: Slot): string | null => {
    const k = pickKey(slot);
    const id = k in picks ? picks[k] : slot.isOptional ? null : slot.items[0].id;
    return id && slot.items.some((i) => i.id === id) ? id : slot.isOptional ? null : slot.items[0].id;
  };
  const chosen = (combo?.slots ?? []).flatMap((slot) => {
    const item = slot.items.find((i) => i.id === selectedOf(slot));
    return item ? [item] : [];
  });

  const toLines = (ref: string): CartLine[] =>
    chosen.map((i) => {
      const optionIds = Object.values(defaultSelection(i)).flat();
      const tag = combo?.serverId ? { comboId: combo.serverId, comboRef: ref, comboName: combo.name } : {};
      return { key: lineKey(i.id, optionIds, '', tag.comboRef), menuItemId: i.id, optionIds, quantity: 1, note: '', name: i.name, ...tag };
    });
  const quoteLines = toLines(QUOTE_REF);
  const q = useQuote(quoteLines, Fulfillment.Delivery, quoteLines.length > 0);
  const quote = q.isCurrent ? q.quote : undefined;

  // Preview menu: priced on screen only (never sent to the server).
  const localItems = chosen.reduce((sum, i) => sum + i.pricePaise, 0);
  const localSavings = Math.floor((localItems * (combo?.discountPercent ?? 0)) / 100);
  const savings = quote ? quote.comboSavingsPaise : isPreview ? localSavings : 0;
  const total = quote ? quote.subtotalPaise : isPreview ? localItems - localSavings : undefined;
  const pct = combo?.discountPercent ?? 0;

  const text = combo?.description ? combo.description : pct > 0 ? COMBO.savingText(pct) : COMBO.text;

  return {
    eyebrow: COMBO.eyebrow,
    title: COMBO.title,
    text,
    choicesLabel: COMBO.choicesLabel,
    choices: defs.map((d) => ({ id: d.id, label: d.discountPercent ? `${d.name} · ${d.discountPercent}% off` : d.name, isActive: d.id === combo?.id, onSelect: () => setActiveId(d.id) })),
    steps: (combo?.slots ?? []).map((slot) => {
      const selectedId = selectedOf(slot);
      const k = pickKey(slot);
      return {
        id: slot.id,
        title: `Choose your ${slot.label.toLowerCase()}`,
        options: [
          ...slot.items.map((i) => ({ id: i.id, label: i.name, priceLabel: formatPaise(i.pricePaise), isSelected: selectedId === i.id, onSelect: () => setPicks((p) => ({ ...p, [k]: i.id })) })),
          ...(slot.isOptional ? [{ id: 'none', label: COMBO.noneLabel, priceLabel: '—', isSelected: selectedId === null, onSelect: () => setPicks((p) => ({ ...p, [k]: null })) }] : []),
        ],
      };
    }),
    bill: {
      title: combo?.serverId ? combo.name : COMBO.billTitle,
      rows: chosen.map((i, n) => ({ id: i.id, label: i.name, priceLabel: formatPaise(quote?.lines[n]?.lineTotalPaise ?? i.pricePaise) })),
      savingsRow: savings > 0 ? { label: COMBO.savingsLabel(pct), priceLabel: `−${formatPaise(savings)}` } : undefined,
      emptyText: COMBO.billEmpty,
      totalLabel: total !== undefined ? formatPaise(total) : quoteLines.length ? '…' : formatPaise(0),
      saveText: savings > 0 ? COMBO.saveText(formatPaise(savings)) : undefined,
      isTotalUpdating: quoteLines.length > 0 && !q.isCurrent && !q.error,
      addButton: {
        label: COMBO.addLabel,
        isDisabled: chosen.length === 0,
        onClick: () => {
          cartActions.addMany(toLines(newComboRef()).map(({ key: _key, ...rest }) => rest));
          showToast(COMBO.addedToast);
        },
      },
    },
  };
}
