import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, Clock, MapPin, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState, Spinner } from '../components/ui/FeedbackUI';

export function SessionsPage() {
  const { t } = useTranslation();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/sessions?limit=30')
      .then((res) => setSessions(res.data.data.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">{t('nav.sessions')}</h1>

      {sessions.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={t('common.noData')}
          description="Confirmed programme sessions will appear here once scheduled from the negotiation workspace."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sessions.map((sess) => (
            <Card key={sess._id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold text-navy-700 bg-navy-50 px-2.5 py-1 rounded">
                    {new Date(sess.scheduledDate).toLocaleDateString()}
                  </span>
                  <StatusBadge status={sess.status} />
                </div>
                <h3 className="text-base font-semibold text-navy-900">{sess.title}</h3>
                <p className="text-xs text-slate-600 mt-1">
                  {sess.schoolId?.name} ↔ {sess.institutionId?.name}
                </p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {sess.startTime} - {sess.endTime}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {sess.venue}
                  </span>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100">
                <Link to={`/sessions/${sess._id}`}>
                  <Button size="sm" variant="outline" className="w-full">
                    Manage Session & Execution <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
