import { Button } from '../common/Button';
import { ConfirmDialog, type ConfirmDialogProps } from '../common/ConfirmDialog';
import { Dialog } from '../common/Dialog';
import { Notice, type NoticeProps } from '../common/Notice';
import { SelectField } from '../common/SelectField';
import { Skeleton } from '../common/Skeleton';
import { TextField } from '../common/TextField';
import { Toggle } from '../common/Toggle';
import s from './menu-admin.module.css';

export type ComboSlotValues = { key: string; id?: string; label: string; categoryId: string; isOptional: boolean };
export type ComboFormValues = { name: string; description: string; discountPercent: string; sortOrder: string; isActive: boolean; slots: ComboSlotValues[] };
type TextKey = 'name' | 'description' | 'discountPercent' | 'sortOrder';

export type ComboFormDialogProps = {
  title: string;
  values: ComboFormValues;
  errors: Record<string, string>;
  formErrorMessage?: string;
  isSaving: boolean;
  saveLabel: string;
  categoryOptions: { value: string; label: string }[];
  canAddSlot: boolean;
  onChange: (field: TextKey | 'isActive', value: string | boolean) => void;
  onSlotChange: (key: string, field: 'label' | 'categoryId' | 'isOptional', value: string | boolean) => void;
  onAddSlot: () => void;
  onRemoveSlot: (key: string) => void;
  onSave: () => void;
  onCancel: () => void;
};

export type ComboRowProps = { id: string; name: string; subtitle: string; isActive: boolean; isBusy: boolean; onToggleActive: (next: boolean) => void; onEdit: () => void; onDelete: () => void };

export type ComboAdminPanelProps = {
  title: string;
  isLoading: boolean;
  notice?: NoticeProps;
  emptyText: string;
  rows: ComboRowProps[];
  onAdd: () => void;
  isAddDisabled: boolean;
  form?: ComboFormDialogProps;
  confirm?: ConfirmDialogProps;
};

function ComboFormDialog(p: ComboFormDialogProps) {
  return (
    <Dialog
      title={p.title}
      onClose={p.onCancel}
      isWide
      actions={
        <>
          <Button label="Cancel" onClick={p.onCancel} isDisabled={p.isSaving} />
          <Button label={p.saveLabel} variant="primary" onClick={p.onSave} isLoading={p.isSaving} />
        </>
      }
    >
      <form className={s.form} onSubmit={(e) => { e.preventDefault(); p.onSave(); }} noValidate>
        {p.formErrorMessage ? <Notice kind="error" text={p.formErrorMessage} /> : null}
        <div className={s.two}>
          <TextField id="combo-name" label="Name" value={p.values.name} onChange={(x) => p.onChange('name', x)} errorMessage={p.errors.name} maxLength={60} isRequired />
          <TextField id="combo-pct" label="Discount %" value={p.values.discountPercent} onChange={(x) => p.onChange('discountPercent', x)} inputMode="numeric" errorMessage={p.errors.discountPercent} hint="Taken off the combo items at checkout" />
        </div>
        <TextField id="combo-desc" label="Description" value={p.values.description} onChange={(x) => p.onChange('description', x)} maxLength={300} hint="Shown under the title on the home page" />
        <div className={s.two}>
          <TextField id="combo-sort" label="Sort order" value={p.values.sortOrder} onChange={(x) => p.onChange('sortOrder', x)} inputMode="numeric" errorMessage={p.errors.sortOrder} hint="Lower shows first" />
          <Toggle label="Combo active" isOn={p.values.isActive} onToggle={(v) => p.onChange('isActive', v)} onText="Active" offText="Hidden" />
        </div>
        <h3 className={s.h2}>Slots</h3>
        {p.errors.slots ? <Notice kind="error" text={p.errors.slots} /> : null}
        {p.values.slots.map((slot, i) => (
          <div key={slot.key} className={s.slotRow}>
            <TextField id={`slot-${slot.key}-label`} label={`Slot ${i + 1} label`} value={slot.label} onChange={(x) => p.onSlotChange(slot.key, 'label', x)} errorMessage={p.errors[`slot-${slot.key}-label`]} maxLength={40} />
            <SelectField id={`slot-${slot.key}-cat`} label="From category" value={slot.categoryId} options={p.categoryOptions} onChange={(x) => p.onSlotChange(slot.key, 'categoryId', x)} errorMessage={p.errors[`slot-${slot.key}-cat`]} />
            <Toggle label={`Slot ${i + 1} optional`} isOn={slot.isOptional} onToggle={(v) => p.onSlotChange(slot.key, 'isOptional', v)} onText="Optional" offText="Required" />
            <Button label="Remove" size="sm" variant="danger" onClick={() => p.onRemoveSlot(slot.key)} ariaLabel={`Remove slot ${i + 1}`} />
          </div>
        ))}
        {p.canAddSlot ? <div><Button label="+ Slot" size="sm" onClick={p.onAddSlot} /></div> : null}
      </form>
    </Dialog>
  );
}

export function ComboAdminPanel(p: ComboAdminPanelProps) {
  return (
    <section className={s.panel} aria-label={p.title}>
      <div className={s.top}>
        <h2 className={s.h2}>{p.title}</h2>
        <Button label="+ Combo" variant="primary" onClick={p.onAdd} isDisabled={p.isAddDisabled} />
      </div>
      {p.notice ? <Notice {...p.notice} /> : null}
      {p.isLoading ? <Skeleton height="6rem" /> : p.rows.length === 0 ? <p className={s.muted}>{p.emptyText}</p> : (
        <ul className={s.list}>
          {p.rows.map((c) => (
            <li key={c.id} className={s.catRow}>
              <span><span className={s.catName}>{c.name}</span><br /><span className={s.muted}>{c.subtitle}</span></span>
              <span className={s.rowBtns}>
                <Toggle label={`${c.name} active`} isOn={c.isActive} onToggle={c.onToggleActive} isDisabled={c.isBusy} onText="Active" offText="Hidden" />
                <Button label="Edit" size="sm" onClick={c.onEdit} ariaLabel={`Edit combo ${c.name}`} />
                <Button label="Delete" size="sm" variant="danger" onClick={c.onDelete} ariaLabel={`Delete combo ${c.name}`} />
              </span>
            </li>
          ))}
        </ul>
      )}
      {p.form ? <ComboFormDialog {...p.form} /> : null}
      {p.confirm ? <ConfirmDialog {...p.confirm} /> : null}
    </section>
  );
}
