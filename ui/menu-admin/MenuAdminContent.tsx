'use client';

import { useComboAdmin } from '@/features/menu-admin/useComboAdmin';
import { useMenuAdmin } from '@/features/menu-admin/useMenuAdmin';
import { ComboAdminPanel } from '@/ui/menu-admin/ComboAdminPanel';
import { MenuAdminView } from '@/ui/menu-admin/MenuAdminView';
import s from '@/ui/menu-admin/menu-admin.module.css';

export function MenuAdminContent() {
  return (
    <div className={s.stack}>
      <MenuAdminView {...useMenuAdmin()} />
      <ComboAdminPanel {...useComboAdmin()} />
    </div>
  );
}
