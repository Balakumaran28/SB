import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FileText, Handshake, Calendar, CheckCircle2, Plus, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/Badge';
import { Alert, Spinner } from '../components/ui/FeedbackUI';
import { Button } from '../components/ui/Button';

export function SchoolDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [school, setSchool] = useState(null);
  const [requests, setRequests] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [schoolRes, propRes, sessRes] = await Promise.all([
          api.get('/schools/me'),
          api.get('/proposals?limit=5'),
          api.get('/sessions?limit=5'),
        ]);
        const mySchool = schoolRes.data.data.school;
        setSchool(mySchool);
        setProposals(propRes.data.data.items || []);
        setSessions(sessRes.data.data.items || []);

        if (mySchool) {
          const reqRes = await api.get(`/requests?schoolId=${mySchool._id}&limit=10`);
          setRequests(reqRes.data.data.items || []);
        }
      } catch {
        // Handled by empty states
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <Spinner label={t('common.loading')} />;

  const completedCount = sessions.filter((s) => s.status === 'completed').length;
  const confirmedCount = sessions.filter((s) => ['confirmed', 'scheduled', 'rescheduled'].includes(s.status)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            {t('dashboard.welcome')}, {user?.name}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {school ? `${school.name} • ${school.district}` : t('nav.schoolProfile')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/requests?new=true">
            <Button variant="primary">
              <Plus className="w-4 h-4" />
              {t('dashboard.newRequest')}
            </Button>
          </Link>
          <Link to="/offerings">
            <Button variant="outline">{t('dashboard.browseOfferings')}</Button>
          </Link>
        </div>
      </div>

      {!school && (
        <Alert type="warning" title={t('nav.schoolProfile')}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>{t('dashboard.completeProfileWarning')}</span>
            <Link to="/school/profile">
              <Button size="sm" variant="primary">
                Complete School Profile
              </Button>
            </Link>
          </div>
        </Alert>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="!p-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-navy-50 text-navy-800">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">{t('dashboard.schoolRequests')}</p>
              <p className="text-2xl font-bold text-navy-900">{requests.length}</p>
            </div>
          </div>
        </Card>
        <Card className="!p-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-blue-50 text-blue-700">
              <Handshake className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">{t('dashboard.activeProposals')}</p>
              <p className="text-2xl font-bold text-navy-900">{proposals.length}</p>
            </div>
          </div>
        </Card>
        <Card className="!p-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-teal-50 text-teal-700">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">{t('dashboard.confirmedSessions')}</p>
              <p className="text-2xl font-bold text-navy-900">{confirmedCount}</p>
            </div>
          </div>
        </Card>
        <Card className="!p-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">{t('dashboard.completedProgrammes')}</p>
              <p className="text-2xl font-bold text-navy-900">{completedCount}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Requests & Proposals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card
          title={t('nav.requests')}
          action={
            <Link to="/requests" className="text-xs font-medium text-teal-700 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          }
        >
          {requests.length === 0 ? (
            <p className="text-sm text-slate-500">{t('common.noData')}</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {requests.slice(0, 5).map((req) => (
                <div key={req._id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-navy-900">{req.title}</p>
                    <p className="text-xs text-slate-500">
                      {req.category} • {req.targetClasses} • {req.expectedStudentCount} students
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card
          title={t('nav.proposals')}
          action={
            <Link to="/proposals" className="text-xs font-medium text-teal-700 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          }
        >
          {proposals.length === 0 ? (
            <p className="text-sm text-slate-500">{t('common.noData')}</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {proposals.slice(0, 5).map((prop) => (
                <Link
                  key={prop._id}
                  to={`/negotiations/${prop._id}`}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium text-navy-900">
                      {prop.requestId?.title || prop.offeringId?.title || 'Collaboration Proposal'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {prop.institutionId?.name}
                    </p>
                  </div>
                  <StatusBadge status={prop.status} />
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
