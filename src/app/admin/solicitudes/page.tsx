import type { Metadata } from 'next';
import { AdminRoleRequestsView } from '@/components/admin/AdminRoleRequestsView';

export const instant = false;

export const metadata: Metadata = { title: 'Solicitudes docentes' };

export default function Page() {
  return <AdminRoleRequestsView />;
}
