import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Users, BookOpen, Handshake, Calendar, Plus, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/Badge';
import { Alert, Spinner } from '../components/ui/FeedbackUI';
import { Button } from '../components/ui/Button';

export function CollegeDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [institution, setInstitution] = useState(null);
  const [clubs, setClubs] = useState([]);
  const [offerings, setOfferings] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [instRes, propRes, sessRes] = await Promise.all([
          api.get('/institutions/me'),
          api.get('/proposals?limit=5'),
          api.get('/sessions?limit=5'),
        ]);
        const myInst = instRes.data.data.institution;
        setInstitution(myInst);
        setProposals(propRes.data.data.items || []);
        setSessions(sessRes.data.data.items || []);

        if (myInst) {
          const [clubsRes, offRes] = await Promise.all([
            api.get(`/clubs?institutionId=${myInst._id}`),
            api.get(`/offerings?institutionId=${myInst._id}`),
          ]);
          setClubs(clubsRes.data.data.items || []);
          setOfferings(offRes.data.data.items || []);
        }
      } catch {
        // Empty states
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <Spinner label={t('common.loading')} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            {t('dashboard.welcome')}, {user?.name}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {institution ? `${institution.name} • ${institution.district}` : t('nav.collegeProfile')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/requests">
            <Button variant="primary">{t('dashboard.browseRequests')}</Button>
          </Link>
          <Link to="/offerings?new=true">
            <Button variant="secondary">
              <Plus className="w-4 h-4" />
              {t('dashboard.newOffering')}
            </Button>
          </Link>
        </div>
      </div>

      {!institution && (
        <Alert type="warning" title={t('nav.collegeProfile')}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>{t('dashboard.completeProfileWarning')}</span>
            <Link to="/college/profile">
              <Button size="sm" variant="primary">
                Complete College Profile
              </Button>
            </Link>
          </div>
        </Alert>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="!p-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-navy-50 text-navy-800">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">{t('nav.clubs')}</p>
              <p className="text-2xl font-bold text-navy-900">{clubs.length}</p>
            </div>
          </div>
        </Card>
        <Card className="!p-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-teal-50 text-teal-700">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">{t('nav.offerings')}</p>
              <p className="text-2xl font-bold text-navy-900">{offerings.length}</p>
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
            <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-700">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">{t('nav.sessions')}</p>
              <p className="text-2xl font-bold text-navy-900">{sessions.length}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
              {proposals.map((p) => (
                <Link
                  key={p._id}
                  to={`/negotiations/${p._id}`}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium text-navy-900">
                      {p.requestId?.title || p.offeringId?.title}
                    </p>
                    <p className="text-xs text-slate-500">{p.schoolId?.name}</p>
                  </div>
                  <StatusBadge status={p.status} />
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card
          title={t('nav.clubs')}
          action={
            <Link to="/college/clubs" className="text-xs font-medium text-teal-700 hover:underline flex items-center gap-1">
              Manage <ArrowRight className="w-3 h-3" />
            </Link>
          }
        >
          {clubs.length === 0 ? (
            <p className="text-sm text-slate-500">{t('common.noData')}</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {clubs.map((c) => (
                <div key={c._id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-navy-900">{c.name}</p>
                    <p className="text-xs text-slate-500">
                      Capacity: {c.volunteerCapacity} volunteers • Lead: {c.studentLeadName || 'TBD'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
