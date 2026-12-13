import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Bell, Check } from 'lucide-react';
import { api } from '../services/api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { EmptyState, Spinner } from '../components/ui/FeedbackUI';

export function NotificationsPage() {
  const { t } = useTranslation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await api.get('/notifications?limit=30');
      setItems(res.data.data.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markAll = async () => {
    await api.patch('/notifications/read-all');
    load();
  };

  if (loading) return <Spinner />;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-navy-900">{t('nav.notifications')}</h1>
        {items.length > 0 && (
          <Button size="sm" variant="outline" onClick={markAll}>
            <Check className="w-4 h-4" /> Mark All Read
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState icon={Bell} title={t('common.noData')} />
      ) : (
        <Card className="!p-0 divide-y divide-slate-100">
          {items.map((n) => (
            <div key={n._id} className={`p-4 ${n.isRead ? 'bg-white' : 'bg-teal-50/40'}`}>
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-navy-900">{n.title}</h4>
                <span className="text-xs text-slate-400">
                  {new Date(n.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-1">{n.message}</p>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
