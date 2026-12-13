import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, Search, FileText, XCircle } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Alert, EmptyState, Spinner } from '../components/ui/FeedbackUI';

export function RequestsPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [requests, setRequests] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [createOpen, setCreateOpen] = useState(searchParams.get('new') === 'true');
  const [proposalTarget, setProposalTarget] = useState(null);

  const [reqForm, setReqForm] = useState({
    title: '',
    titleTa: '',
    category: 'AI & Digital Literacy',
    description: '',
    learningObjectivesText: '',
    targetClasses: 'Class 9-11',
    expectedStudentCount: 60,
    durationHours: 2,
    startDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10),
    equipmentText: '',
    additionalNotes: '',
  });

  const [propForm, setPropForm] = useState({
    programmeOutline: '',
    sessionStructure: '30m intro, 60m hands-on activity, 30m Q&A',
    volunteerCapacity: 6,
    durationHours: 2,
    resourcesText: 'Projector',
    proposedDate: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
    additionalDetails: '',
  });

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '9',
      });
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      if (statusFilter) params.set('status', statusFilter);

      const [reqRes, catRes] = await Promise.all([
        api.get(`/requests?${params.toString()}`),
        api.get('/admin/categories'),
      ]);
      setRequests(reqRes.data.data.items || []);
      setPagination(reqRes.data.data.pagination || { total: 0, pages: 1 });
      setCategories(catRes.data.data.categories || []);
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, [page, search, category, statusFilter]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/requests', {
        title: reqForm.title,
        titleTa: reqForm.titleTa,
        category: reqForm.category,
        description: reqForm.description,
        learningObjectives: reqForm.learningObjectivesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        targetClasses: reqForm.targetClasses,
        expectedStudentCount: Number(reqForm.expectedStudentCount),
        durationHours: Number(reqForm.durationHours),
        preferredDateRange: {
          startDate: reqForm.startDate,
          endDate: reqForm.endDate,
        },
        equipmentRequirements: reqForm.equipmentText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        additionalNotes: reqForm.additionalNotes,
      });
      setCreateOpen(false);
      setSuccess('Programme request published successfully.');
      loadRequests();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  const handleSubmitProposal = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post(`/proposals/for-request/${proposalTarget._id}`, {
        programmeOutline: propForm.programmeOutline,
        sessionStructure: propForm.sessionStructure,
        volunteerCapacity: Number(propForm.volunteerCapacity),
        expectedStudentCount: proposalTarget.expectedStudentCount,
        durationHours: Number(propForm.durationHours),
        resourcesRequired: propForm.resourcesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        proposedDates: [propForm.proposedDate],
        additionalDetails: propForm.additionalDetails,
      });
      setProposalTarget(null);
      navigate(`/negotiations/${res.data.data.proposal._id}`);
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  const handleCancelRequest = async (id) => {
    try {
      await api.post(`/requests/${id}/cancel`);
      loadRequests();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-navy-900">{t('nav.requests')}</h1>
        {user?.role === 'school_management' && (
          <Button onClick={() => setCreateOpen(true)} data-testid="new-request-btn">
            <Plus className="w-4 h-4" />
            {t('dashboard.newRequest')}
          </Button>
        )}
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      {/* Filters */}
      <Card className="!p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t('common.search')}
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_review">In Review</option>
            <option value="negotiating">Negotiating</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </Card>

      {loading ? (
        <Spinner />
      ) : requests.length === 0 ? (
        <EmptyState icon={FileText} title={t('common.noData')} description="No programme requests match your current filters." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {requests.map((req) => (
            <Card key={req._id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-xs font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                    {req.category}
                  </span>
                  <StatusBadge status={req.status} />
                </div>
                <h3 className="text-base font-semibold text-navy-900">{req.title}</h3>
                {req.titleTa && <p className="text-xs text-slate-500 mt-0.5">{req.titleTa}</p>}
                <p className="text-xs font-medium text-slate-700 mt-2">
                  {req.schoolId?.name} ({req.district})
                </p>
                <p className="text-sm text-slate-600 mt-2 line-clamp-3">{req.description}</p>
                <div className="mt-3 text-xs text-slate-500 space-y-1">
                  <p>Target: {req.targetClasses} • ~{req.expectedStudentCount} students</p>
                  <p>Duration: {req.durationHours} hrs</p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                {user?.role === 'college_management' && !['completed', 'cancelled', 'confirmed'].includes(req.status) && (
                  <Button size="sm" variant="secondary" onClick={() => setProposalTarget(req)} className="w-full">
                    Submit Proposal
                  </Button>
                )}
                {user?.role === 'school_management' &&
                  req.createdBy === user._id &&
                  !['completed', 'cancelled'].includes(req.status) && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCancelRequest(req._id)}
                      className="text-red-600 border-red-200 hover:bg-red-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel Request
                    </Button>
                  )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span className="px-3 py-1.5 text-sm text-slate-600">
            Page {page} of {pagination.pages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= pagination.pages} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </div>
      )}

      {/* Create Request Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title={t('dashboard.newRequest')} maxWidth="max-w-2xl">
        <form onSubmit={handleCreateRequest} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Programme Title (English)</label>
              <input
                required
                value={reqForm.title}
                onChange={(e) => setReqForm({ ...reqForm, title: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
              <select
                value={reqForm.category}
                onChange={(e) => setReqForm({ ...reqForm, category: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {categories.length > 0 ? (
                  categories.map((c) => (
                    <option key={c._id} value={c.name}>
                      {c.name}
                    </option>
                  ))
                ) : (
                  <option value="AI & Digital Literacy">AI & Digital Literacy</option>
                )}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea
              required
              minLength={10}
              rows={3}
              value={reqForm.description}
              onChange={(e) => setReqForm({ ...reqForm, description: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Target Classes</label>
              <input
                required
                value={reqForm.targetClasses}
                onChange={(e) => setReqForm({ ...reqForm, targetClasses: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Expected Students</label>
              <input
                type="number"
                required
                min={1}
                value={reqForm.expectedStudentCount}
                onChange={(e) => setReqForm({ ...reqForm, expectedStudentCount: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Duration (Hours)</label>
              <input
                type="number"
                step="0.5"
                required
                min={0.5}
                value={reqForm.durationHours}
                onChange={(e) => setReqForm({ ...reqForm, durationHours: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Preferred Start Date</label>
              <input
                type="date"
                required
                value={reqForm.startDate}
                onChange={(e) => setReqForm({ ...reqForm, startDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Preferred End Date</label>
              <input
                type="date"
                required
                value={reqForm.endDate}
                onChange={(e) => setReqForm({ ...reqForm, endDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit">{t('common.submit')}</Button>
          </div>
        </form>
      </Modal>

      {/* Submit Proposal Modal (College) */}
      <Modal
        open={!!proposalTarget}
        onClose={() => setProposalTarget(null)}
        title={`Submit Proposal: ${proposalTarget?.title || ''}`}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmitProposal} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Programme Outline</label>
            <textarea
              required
              minLength={10}
              rows={3}
              value={propForm.programmeOutline}
              onChange={(e) => setPropForm({ ...propForm, programmeOutline: e.target.value })}
              placeholder="Describe how your college/club will deliver this programme..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Session Structure</label>
            <input
              required
              value={propForm.sessionStructure}
              onChange={(e) => setPropForm({ ...propForm, sessionStructure: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Volunteers</label>
              <input
                type="number"
                min={1}
                required
                value={propForm.volunteerCapacity}
                onChange={(e) => setPropForm({ ...propForm, volunteerCapacity: e.target.value })}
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
                value={propForm.durationHours}
                onChange={(e) => setPropForm({ ...propForm, durationHours: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Proposed Date</label>
              <input
                type="date"
                required
                value={propForm.proposedDate}
                onChange={(e) => setPropForm({ ...propForm, proposedDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setProposalTarget(null)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="secondary">
              Submit Proposal
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
