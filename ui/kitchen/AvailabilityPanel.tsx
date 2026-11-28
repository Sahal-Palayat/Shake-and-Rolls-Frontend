import { Sheet } from '../common/Sheet';
import { Skeleton } from '../common/Skeleton';
import { TextField } from '../common/TextField';
import { Toggle } from '../common/Toggle';
import s from './kitchen.module.css';

export type AvailabilityRowProps = { id: string; name: string; categoryName: string; isAvailable: boolean; isBusy: boolean; onToggle: (next: boolean) => void };

export type AvailabilityPanelProps = {
  title: string;
  isLoading: boolean;
  search: string;
  onSearch: (v: string) => void;
  rows: AvailabilityRowProps[];
  emptyText: string;
  closeLabel: string;
  onClose: () => void;
};

/** Side panel on wide screens, bottom sheet on phones: it reuses the shared Sheet. */
export function AvailabilityPanel(p: AvailabilityPanelProps) {
  return (
    <Sheet title={p.title} closeLabel={p.closeLabel} onClose={p.onClose} placement="right">
      <TextField id="av-search" type="search" label="Find item" value={p.search} onChange={p.onSearch} />
      {p.isLoading ? (
        <div className={s.panelList} role="status" aria-label="Loading">
          <Skeleton height="3.5rem" />
          <Skeleton height="3.5rem" />
          <Skeleton height="3.5rem" />
        </div>
      ) : p.rows.length === 0 ? (
        <p className={s.muted}>{p.emptyText}</p>
      ) : (
        <ul className={s.panelList}>
          {p.rows.map((r) => (
            <li key={r.id} className={`${s.avRow} ${r.isAvailable ? '' : s.avOff}`}>
              <span><span className={s.avName}>{r.name}</span><br /><span className={s.muted}>{r.categoryName}</span></span>
              <Toggle label={`${r.name} available`} isOn={r.isAvailable} onToggle={r.onToggle} isDisabled={r.isBusy} onText="In stock" offText="Sold out" />
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}
