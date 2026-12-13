import { useTranslation } from 'react-i18next';

const STATUS_STYLES = {
  open: 'bg-teal-50 text-teal-800 border-teal-200',
  active: 'bg-teal-50 text-teal-800 border-teal-200',
  verified: 'bg-teal-50 text-teal-800 border-teal-200',
  approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  accepted: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  mutually_confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  completed: 'bg-navy-50 text-navy-800 border-navy-200',
  in_review: 'bg-amber-50 text-amber-800 border-amber-200',
  under_review: 'bg-amber-50 text-amber-800 border-amber-200',
  negotiating: 'bg-blue-50 text-blue-800 border-blue-200',
  submitted: 'bg-blue-50 text-blue-800 border-blue-200',
  submitted_externally: 'bg-blue-50 text-blue-800 border-blue-200',
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  pending_submission: 'bg-amber-50 text-amber-800 border-amber-200',
  modification_requested: 'bg-orange-50 text-orange-800 border-orange-200',
  additional_info_required: 'bg-orange-50 text-orange-800 border-orange-200',
  rescheduled: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  not_required: 'bg-slate-100 text-slate-700 border-slate-200',
  rejected: 'bg-red-50 text-red-800 border-red-200',
  cancelled: 'bg-red-50 text-red-800 border-red-200',
  withdrawn: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function StatusBadge({ status }) {
  const { t } = useTranslation();
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  const label = t(`status.${status}`, { defaultValue: status?.replace(/_/g, ' ') || 'Unknown' });

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}
    >
      {label}
    </span>
  );
}
