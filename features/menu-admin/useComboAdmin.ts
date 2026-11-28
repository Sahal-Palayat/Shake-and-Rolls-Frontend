'use client';

import { useCallback, useEffect, useState } from 'react';
import type { components } from '@/types/api';
import type { ComboAdminPanelProps, ComboFormValues, ComboSlotValues } from '@/ui/menu-admin/ComboAdminPanel';
import type { NoticeProps } from '@/ui/common/Notice';
import { api, errorText, unwrap } from '@/features/api/client';

type Combo = components['schemas']['ComboDto'];
type Category = components['schemas']['CategoryDto'];

const MAX_SLOTS = 6;
let slotSeq = 0;
const newSlot = (over: Partial<ComboSlotValues> = {}): ComboSlotValues => ({ key: `s${++slotSeq}`, label: '', categoryId: '', isOptional: false, ...over });
const emptyForm = (): ComboFormValues => ({
  name: 'Student combo',
  description: '',
  discountPercent: '15',
  sortOrder: '0',
  isActive: true,
  slots: [newSlot({ label: 'Roll' }), newSlot({ label: 'Shake' }), newSlot({ label: 'Fries', isOptional: true })],
});

type Dlg = { id?: string; values: ComboFormValues; errors: Record<string, string>; formError?: string; saving: boolean };

export function validateCombo(v: ComboFormValues): Record<string, string> {
  const e: Record<string, string> = {};
  if (!v.name.trim()) e.name = 'Name is required';
  if (!/^\d{1,2}$/.test(v.discountPercent.trim()) || Number(v.discountPercent) > 90) e.discountPercent = 'Whole number from 0 to 90';
  if (!/^\d{1,6}$/.test(v.sortOrder.trim())) e.sortOrder = 'Whole number, 0 or more';
  if (v.slots.length < 2) e.slots = 'Add at least 2 slots';
  else if (!v.slots.some((s) => !s.isOptional)) e.slots = 'At least one slot must be required';
  const seen = new Set<string>();
  v.slots.forEach((s) => {
    if (!s.label.trim()) e[`slot-${s.key}-label`] = 'Label is required';
    if (!s.categoryId) e[`slot-${s.key}-cat`] = 'Choose a category';
    else if (seen.has(s.categoryId)) e[`slot-${s.key}-cat`] = 'Each slot needs its own category';
    seen.add(s.categoryId);
  });
  return e;
}

/** Admin: create and edit combos. The discount is applied by the server when a customer orders a full combo. */
export function useComboAdmin(): ComboAdminPanelProps {
  const [combos, setCombos] = useState<Combo[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [notice, setNotice] = useState<NoticeProps>();
  const [dlg, setDlg] = useState<Dlg | null>(null);
  const [confirm, setConfirm] = useState<{ id: string; name: string; busy: boolean } | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());

  const fail = useCallback((e: unknown) => setNotice({ kind: 'error', text: errorText(e), onDismiss: () => setNotice(undefined) }), []);
  const load = useCallback(async () => {
    try {
      const [c, cats] = await Promise.all([unwrap(api.GET('/api/combos/all')), unwrap(api.GET('/api/menu/categories'))]);
      setCombos(c);
      setCategories(cats);
    } catch (e) {
      fail(e);
    } finally {
      setLoading(false);
    }
  }, [fail]);
  useEffect(() => {
    void load();
  }, [load]);

  const catName = new Map(categories.map((c) => [c.id, c.name]));
  const setValues = (fn: (v: ComboFormValues) => ComboFormValues) => setDlg((d) => (d ? { ...d, values: fn(d.values), errors: {} } : d));

  const open = (c?: Combo) =>
    setDlg({
      id: c?.id,
      errors: {},
      saving: false,
      values: c
        ? { name: c.name, description: c.description ?? '', discountPercent: String(c.discountPercent), sortOrder: String(c.sortOrder), isActive: c.isActive, slots: c.slots.map((s) => newSlot({ id: s.id, label: s.label, categoryId: s.categoryId, isOptional: s.isOptional })) }
        : emptyForm(),
    });

  const save = async () => {
    if (!dlg) return;
    const errors = validateCombo(dlg.values);
    if (Object.keys(errors).length) return setDlg({ ...dlg, errors });
    const v = dlg.values;
    const body = {
      name: v.name.trim(),
      description: v.description.trim() || undefined,
      discountPercent: Number(v.discountPercent),
      sortOrder: Number(v.sortOrder),
      isActive: v.isActive,
      slots: v.slots.map((s) => ({ ...(s.id ? { id: s.id } : {}), label: s.label.trim(), categoryId: s.categoryId, isOptional: s.isOptional })),
    };
    setDlg({ ...dlg, saving: true, formError: undefined });
    try {
      const saved = dlg.id
        ? await unwrap(api.PATCH('/api/combos/{id}', { params: { path: { id: dlg.id } }, body }))
        : await unwrap(api.POST('/api/combos', { body }));
      setCombos((xs) => (dlg.id ? xs.map((x) => (x.id === saved.id ? saved : x)) : [...xs, saved]));
      setDlg(null);
      setNotice({ kind: 'success', text: `Saved "${saved.name}"`, onDismiss: () => setNotice(undefined) });
    } catch (e) {
      setDlg((d) => (d ? { ...d, saving: false, formError: errorText(e) } : d));
    }
  };

  const toggleActive = async (c: Combo, isActive: boolean) => {
    setBusyIds((b) => new Set(b).add(c.id));
    try {
      const saved = await unwrap(api.PATCH('/api/combos/{id}', { params: { path: { id: c.id } }, body: { isActive } }));
      setCombos((xs) => xs.map((x) => (x.id === saved.id ? saved : x)));
    } catch (e) {
      fail(e);
    } finally {
      setBusyIds((b) => { const n = new Set(b); n.delete(c.id); return n; });
    }
  };

  const remove = async () => {
    if (!confirm) return;
    setConfirm({ ...confirm, busy: true });
    try {
      await unwrap(api.DELETE('/api/combos/{id}', { params: { path: { id: confirm.id } } }));
      setCombos((xs) => xs.filter((x) => x.id !== confirm.id));
      setConfirm(null);
    } catch (e) {
      setConfirm(null);
      fail(e);
    }
  };

  const categoryOptions = [{ value: '', label: 'Choose…' }, ...categories.map((c) => ({ value: c.id, label: c.name }))];

  return {
    title: 'Combos',
    isLoading,
    notice,
    emptyText: categories.length < 2 ? 'Add at least two menu categories (for example Rolls and Shakes), then build a combo from them.' : 'No combos yet. The home page shows a plain bundle without a discount until you add one.',
    onAdd: () => open(),
    isAddDisabled: categories.length < 2,
    rows: combos.map((c) => ({
      id: c.id,
      name: c.name,
      subtitle: `${c.discountPercent}% off · ${c.slots.map((s) => `${s.label} (${catName.get(s.categoryId) ?? 'missing category'}${s.isOptional ? ', optional' : ''})`).join(' + ')}`,
      isActive: c.isActive,
      isBusy: busyIds.has(c.id),
      onToggleActive: (next: boolean) => void toggleActive(c, next),
      onEdit: () => open(c),
      onDelete: () => setConfirm({ id: c.id, name: c.name, busy: false }),
    })),
    form: dlg
      ? {
          title: dlg.id ? 'Edit combo' : 'New combo',
          values: dlg.values,
          errors: dlg.errors,
          formErrorMessage: dlg.formError,
          isSaving: dlg.saving,
          saveLabel: dlg.id ? 'Save changes' : 'Create combo',
          categoryOptions,
          canAddSlot: dlg.values.slots.length < MAX_SLOTS,
          onChange: (field, value) => setValues((v) => ({ ...v, [field]: value })),
          onSlotChange: (key, field, value) => setValues((v) => ({ ...v, slots: v.slots.map((s) => (s.key === key ? { ...s, [field]: value } : s)) })),
          onAddSlot: () => setValues((v) => ({ ...v, slots: [...v.slots, newSlot()] })),
          onRemoveSlot: (key) => setValues((v) => ({ ...v, slots: v.slots.filter((s) => s.key !== key) })),
          onSave: () => void save(),
          onCancel: () => setDlg(null),
        }
      : undefined,
    confirm: confirm
      ? { title: 'Delete combo?', message: `"${confirm.name}" disappears from the home page. Orders already placed keep their discount.`, confirmLabel: 'Delete', cancelLabel: 'Keep', isBusy: confirm.busy, onConfirm: () => void remove(), onCancel: () => setConfirm(null) }
      : undefined,
  };
}
