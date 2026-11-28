/**
 * Pure cart rules. No browser, no React, no prices: prices only ever come from the server (POST /api/orders/quote).
 * A cart line is "what the customer picked", nothing more.
 */
export type CartLine = {
  key: string; // identifies this exact combination in the cart
  menuItemId: string;
  optionIds: string[]; // sorted
  quantity: number;
  note: string;
  name: string; // display snapshot so the cart reads right before the menu has loaded
  /** Set on every line of one combo. The lines of a combo move together: same quantity, removed together. */
  comboId?: string;
  comboRef?: string;
  comboName?: string;
};

export type CartLineInput = Omit<CartLine, 'key'>;

/** Display cap only. The API enforces its own limits and answers 400 if this is out of step. */
export const MAX_QTY = 10;
export const MAX_LINES = 30;
export const NOTE_MAX = 200;

const sortedIds = (ids: string[]) => [...new Set(ids)].sort();

export function lineKey(menuItemId: string, optionIds: string[], note: string, comboRef?: string): string {
  const base = `${menuItemId}|${sortedIds(optionIds).join(',')}|${note.trim().toLowerCase()}`;
  return comboRef ? `${base}|combo:${comboRef}` : base;
}

const COMBO_REF = /^[A-Za-z0-9_-]{1,24}$/;
const OBJECT_ID = /^[a-f0-9]{24}$/i;

/** A short label that groups the lines of one combo. Unique enough within one cart. */
export function newComboRef(): string {
  return `c${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`.slice(0, 24);
}

/** Lines that move together with `key`: the whole combo, or just the line itself. */
const groupOf = (lines: CartLine[], key: string): Set<string> => {
  const line = lines.find((l) => l.key === key);
  if (!line?.comboRef) return new Set([key]);
  return new Set(lines.filter((l) => l.comboRef === line.comboRef).map((l) => l.key));
};

export function addLine(lines: CartLine[], input: CartLineInput): CartLine[] {
  const optionIds = sortedIds(input.optionIds);
  const note = input.note.trim().slice(0, NOTE_MAX);
  const combo: Pick<CartLine, 'comboId' | 'comboRef' | 'comboName'> =
    input.comboId && input.comboRef && OBJECT_ID.test(input.comboId) && COMBO_REF.test(input.comboRef)
      ? { comboId: input.comboId, comboRef: input.comboRef, ...(input.comboName ? { comboName: input.comboName.slice(0, 60) } : {}) }
      : {};
  const key = lineKey(input.menuItemId, optionIds, note, combo.comboRef);
  const qty = Math.max(1, Math.floor(input.quantity));
  const i = lines.findIndex((l) => l.key === key);
  if (i >= 0) return lines.map((l, n) => (n === i ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + qty) } : l));
  if (lines.length >= MAX_LINES) return lines;
  return [...lines, { key, menuItemId: input.menuItemId, optionIds, quantity: Math.min(MAX_QTY, qty), note, name: input.name, ...combo }];
}

/** 0 or less removes the line. A combo line changes (or removes) the whole combo, so the server sees a valid combo. */
export function setQuantity(lines: CartLine[], key: string, quantity: number): CartLine[] {
  const group = groupOf(lines, key);
  if (quantity <= 0) return lines.filter((l) => !group.has(l.key));
  return lines.map((l) => (group.has(l.key) ? { ...l, quantity: Math.min(MAX_QTY, Math.floor(quantity)) } : l));
}

export const removeLine = (lines: CartLine[], key: string): CartLine[] => {
  const group = groupOf(lines, key);
  return lines.filter((l) => !group.has(l.key));
};

export const itemCount = (lines: CartLine[]): number => lines.reduce((n, l) => n + l.quantity, 0);

/** Total quantity of one menu item across all its variants (for the "x in cart" hint on the menu). */
export const quantityOfItem = (lines: CartLine[], menuItemId: string): number =>
  lines.reduce((n, l) => (l.menuItemId === menuItemId ? n + l.quantity : n), 0);

/** Reads whatever is in storage and keeps only what is safe to use. Bad data = empty cart, never a crash. */
export function parseCart(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    let out: CartLine[] = [];
    for (const r of data.slice(0, MAX_LINES)) {
      if (typeof r !== 'object' || r === null) continue;
      const o = r as Record<string, unknown>;
      if (typeof o.menuItemId !== 'string' || !/^[a-f0-9]{24}$/i.test(o.menuItemId)) continue;
      const optionIds = Array.isArray(o.optionIds) ? o.optionIds.filter((x): x is string => typeof x === 'string' && /^[a-f0-9]{24}$/i.test(x)) : [];
      const quantity = Number(o.quantity);
      if (!Number.isFinite(quantity) || quantity < 1) continue;
      out = addLine(out, {
        menuItemId: o.menuItemId,
        optionIds,
        quantity: Math.min(MAX_QTY, Math.floor(quantity)),
        note: typeof o.note === 'string' ? o.note : '',
        name: typeof o.name === 'string' ? o.name.slice(0, 120) : 'Item',
        ...(typeof o.comboId === 'string' && typeof o.comboRef === 'string'
          ? { comboId: o.comboId, comboRef: o.comboRef, comboName: typeof o.comboName === 'string' ? o.comboName : undefined }
          : {}),
      });
    }
    return out;
  } catch {
    return [];
  }
}

/** The body for POST /api/orders/quote and POST /api/orders. Same lines, so the quote and the order agree. */
export function toOrderLines(lines: CartLine[]): { menuItemId: string; quantity: number; optionIds?: string[]; note?: string; comboId?: string; comboRef?: string }[] {
  return lines.map((l) => ({
    menuItemId: l.menuItemId,
    quantity: l.quantity,
    ...(l.optionIds.length ? { optionIds: l.optionIds } : {}),
    ...(l.note ? { note: l.note } : {}),
    ...(l.comboId && l.comboRef ? { comboId: l.comboId, comboRef: l.comboRef } : {}),
  }));
}
