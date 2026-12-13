import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, Search, BookOpen } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Alert, EmptyState, Spinner } from '../components/ui/FeedbackUI';

export function OfferingsPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [offerings, setOfferings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(searchParams.get('new') === 'true');
  const [interestTarget, setInterestTarget] = useState(null);

  const [offForm, setOffForm] = useState({
    title: '',
    category: 'AI & Digital Literacy',
    description: '',
    targetClasses: 'Classes 8-12',
    teamCapacity: 6,
    durationHours: 2,
    serviceLocation: 'Coimbatore',
  });

  const [interestForm, setInterestForm] = useState({
    expectedStudentCount: 50,
    proposedDate: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
    additionalDetails: '',
  });

  const loadOfferings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      const res = await api.get(`/offerings?${params.toString()}`);
      setOfferings(res.data.data.items || []);
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadOfferings();
  }, [loadOfferings]);

  const handleCreateOffering = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/offerings', {
        ...offForm,
        teamCapacity: Number(offForm.teamCapacity),
        durationHours: Number(offForm.durationHours),
      });
      setCreateOpen(false);
      loadOfferings();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  const handleExpressInterest = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post(`/proposals/for-offering/${interestTarget._id}`, {
        expectedStudentCount: Number(interestForm.expectedStudentCount),
        proposedDates: [interestForm.proposedDate],
        additionalDetails: interestForm.additionalDetails,
      });
      setInterestTarget(null);
      navigate(`/negotiations/${res.data.data.proposal._id}`);
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-navy-900">{t('nav.offerings')}</h1>
        {user?.role === 'college_management' && (
          <Button onClick={() => setCreateOpen(true)} data-testid="new-offering-btn">
            <Plus className="w-4 h-4" />
            {t('dashboard.newOffering')}
          </Button>
        )}
      </div>

      {error && <Alert type="error">{error}</Alert>}

      <Card className="!p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('common.search')}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
      </Card>

      {loading ? (
        <Spinner />
      ) : offerings.length === 0 ? (
        <EmptyState icon={BookOpen} title={t('common.noData')} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {offerings.map((off) => (
            <Card key={off._id} className="flex flex-col justify-between">
              <div>
                <span className="text-xs font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                  {off.category}
                </span>
                <h3 className="text-base font-semibold text-navy-900 mt-2">{off.title}</h3>
                <p className="text-xs font-medium text-slate-700 mt-1">
                  {off.institutionId?.name}
                  {off.clubId ? ` • ${off.clubId.name}` : ''}
                </p>
                <p className="text-sm text-slate-600 mt-2">{off.description}</p>
                <div className="mt-3 text-xs text-slate-500 space-y-1">
                  <p>Target: {off.targetClasses} • {off.durationHours} hrs</p>
                  <p>Team Capacity: {off.teamCapacity} volunteers • {off.serviceLocation}</p>
                </div>
              </div>

              {user?.role === 'school_management' && (
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="w-full"
                    onClick={() => setInterestTarget(off)}
                  >
                    Express Interest
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Create Offering Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title={t('dashboard.newOffering')}>
        <form onSubmit={handleCreateOffering} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Programme Title</label>
            <input
              required
              value={offForm.title}
              onChange={(e) => setOffForm({ ...offForm, title: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
            <input
              required
              value={offForm.category}
              onChange={(e) => setOffForm({ ...offForm, category: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea
              required
              minLength={10}
              rows={3}
              value={offForm.description}
              onChange={(e) => setOffForm({ ...offForm, description: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Target Classes</label>
              <input
                required
                value={offForm.targetClasses}
                onChange={(e) => setOffForm({ ...offForm, targetClasses: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Team Size</label>
              <input
                type="number"
                min={1}
                required
                value={offForm.teamCapacity}
                onChange={(e) => setOffForm({ ...offForm, teamCapacity: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Duration (hrs)</label>
              <input
                type="number"
                step="0.5"
                min={0.5}
                required
                value={offForm.durationHours}
                onChange={(e) => setOffForm({ ...offForm, durationHours: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>{t('common.cancel')}</Button>
            <Button type="submit">{t('common.submit')}</Button>
          </div>
        </form>
      </Modal>

      {/* Express Interest Modal */}
      <Modal
        open={!!interestTarget}
        onClose={() => setInterestTarget(null)}
        title={`Express Interest: ${interestTarget?.title || ''}`}
      >
        <form onSubmit={handleExpressInterest} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Expected Students</label>
              <input
                type="number"
                min={1}
                required
                value={interestForm.expectedStudentCount}
                onChange={(e) => setInterestForm({ ...interestForm, expectedStudentCount: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Preferred Date</label>
              <input
                type="date"
                required
                value={interestForm.proposedDate}
                onChange={(e) => setInterestForm({ ...interestForm, proposedDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Notes for College</label>
            <textarea
              rows={2}
              value={interestForm.additionalDetails}
              onChange={(e) => setInterestForm({ ...interestForm, additionalDetails: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setInterestTarget(null)}>{t('common.cancel')}</Button>
            <Button type="submit" variant="secondary">Send Request</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
