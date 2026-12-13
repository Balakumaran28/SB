import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Calendar, ShieldAlert, Send } from 'lucide-react';
import { api } from '../services/api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/Badge';
import { Alert, Spinner } from '../components/ui/FeedbackUI';

export function NegotiationWorkspacePage() {
  const { proposalId } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [negotiation, setNegotiation] = useState(null);
  const [permission, setPermission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [counterForm, setCounterForm] = useState({
    proposedDate: '',
    durationHours: 2,
    studentCapacity: 50,
    venueRequirements: 'School Auditorium',
    message: '',
  });

  const [permForm, setPermForm] = useState({
    permissionRequired: true,
    responsibleAuthority: '',
    externalReferenceNumber: '',
    status: 'pending_submission',
    remarks: '',
  });
  const [permFile, setPermFile] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [negRes, permRes] = await Promise.all([
        api.get(`/negotiations/${proposalId}`),
        api.get(`/permissions/${proposalId}`),
      ]);
      const neg = negRes.data.data.negotiation;
      const perm = permRes.data.data.permission;
      setNegotiation(neg);
      setPermission(perm);

      setCounterForm((prev) => ({
        ...prev,
        proposedDate: neg.currentTerms?.proposedDates?.[0]
          ? new Date(neg.currentTerms.proposedDates[0]).toISOString().slice(0, 10)
          : new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        durationHours: neg.currentTerms?.durationHours || 2,
        studentCapacity: neg.currentTerms?.studentCapacity || 50,
        venueRequirements: neg.currentTerms?.venueRequirements || 'School Premises',
      }));

      setPermForm({
        permissionRequired: perm.permissionRequired,
        responsibleAuthority: perm.responsibleAuthority || '',
        externalReferenceNumber: perm.externalReferenceNumber || '',
        status: perm.status,
        remarks: perm.remarks || '',
      });
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, [proposalId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCounterproposal = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post(`/negotiations/${proposalId}/actions`, {
        actionType: 'counterproposal',
        proposedDates: [counterForm.proposedDate],
        durationHours: Number(counterForm.durationHours),
        studentCapacity: Number(counterForm.studentCapacity),
        venueRequirements: counterForm.venueRequirements,
        message: counterForm.message,
      });
      setCounterForm((p) => ({ ...p, message: '' }));
      setSuccess('Counterproposal sent.');
      loadData();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  const handleConfirmTerms = async () => {
    setError('');
    setSuccess('');
    try {
      await api.post(`/negotiations/${proposalId}/actions`, {
        actionType: 'accept_terms',
        confirmedDate: negotiation.currentTerms?.proposedDates?.[0],
        message: 'Confirmed current schedule and terms.',
      });
      setSuccess('Terms confirmed by your organisation.');
      loadData();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  const handleUpdatePermission = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const fd = new FormData();
      fd.append('permissionRequired', String(permForm.permissionRequired));
      fd.append('responsibleAuthority', permForm.responsibleAuthority);
      fd.append('externalReferenceNumber', permForm.externalReferenceNumber);
      fd.append('status', permForm.status);
      fd.append('remarks', permForm.remarks);
      if (permFile) fd.append('documents', permFile);

      await api.patch(`/permissions/${proposalId}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPermFile(null);
      setSuccess('Permission record updated.');
      loadData();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  const handleScheduleSession = async () => {
    setError('');
    try {
      const res = await api.post('/sessions', {
        proposalId,
        scheduledDate: negotiation.confirmedDate || negotiation.currentTerms?.proposedDates?.[0],
        venue: negotiation.currentTerms?.venueRequirements || 'School Premises',
      });
      navigate(`/sessions/${res.data.data.session._id}`);
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  if (loading) return <Spinner />;
  if (!negotiation) return <Alert type="error">{error || 'Workspace not found'}</Alert>;

  const permissionResolved =
    !permission?.permissionRequired || ['approved', 'not_required'].includes(permission?.status);
  const canSchedule = negotiation.status === 'mutually_confirmed' && permissionResolved;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">{t('negotiation.title')}</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {negotiation.schoolId?.name} ↔ {negotiation.institutionId?.name}
          </p>
        </div>
        <StatusBadge status={negotiation.status} />
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Current Terms & Negotiation History */}
        <div className="lg:col-span-2 space-y-6">
          <Card
            title={t('negotiation.currentTerms')}
            action={
              <Button size="sm" variant="secondary" onClick={handleConfirmTerms}>
                <CheckCircle2 className="w-4 h-4" />
                {t('negotiation.confirmTerms')}
              </Button>
            }
          >
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Proposed Date</p>
                <p className="font-semibold text-navy-900">
                  {negotiation.currentTerms?.proposedDates?.[0]
                    ? new Date(negotiation.currentTerms.proposedDates[0]).toLocaleDateString()
                    : 'TBD'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Duration</p>
                <p className="font-semibold text-navy-900">{negotiation.currentTerms?.durationHours} hrs</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Student Capacity</p>
                <p className="font-semibold text-navy-900">{negotiation.currentTerms?.studentCapacity}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Venue</p>
                <p className="font-semibold text-navy-900">{negotiation.currentTerms?.venueRequirements}</p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-4 text-xs">
              <span className={negotiation.schoolConfirmed ? 'text-emerald-700 font-semibold' : 'text-amber-700'}>
                School: {negotiation.schoolConfirmed ? t('negotiation.schoolConfirmed') : t('negotiation.awaitingConfirmation')}
              </span>
              <span className={negotiation.collegeConfirmed ? 'text-emerald-700 font-semibold' : 'text-amber-700'}>
                College: {negotiation.collegeConfirmed ? t('negotiation.collegeConfirmed') : t('negotiation.awaitingConfirmation')}
              </span>
            </div>
          </Card>

          {/* Counterproposal Form */}
          <Card title={t('negotiation.sendCounterproposal')}>
            <form onSubmit={handleCounterproposal} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Proposed Date</label>
                  <input
                    type="date"
                    required
                    value={counterForm.proposedDate}
                    onChange={(e) => setCounterForm({ ...counterForm, proposedDate: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Duration (hrs)</label>
                  <input
                    type="number"
                    step="0.5"
                    min={0.5}
                    value={counterForm.durationHours}
                    onChange={(e) => setCounterForm({ ...counterForm, durationHours: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Student Capacity</label>
                  <input
                    type="number"
                    min={1}
                    value={counterForm.studentCapacity}
                    onChange={(e) => setCounterForm({ ...counterForm, studentCapacity: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Venue / Note</label>
                <input
                  value={counterForm.message}
                  onChange={(e) => setCounterForm({ ...counterForm, message: e.target.value })}
                  placeholder="Propose schedule adjustment or equipment note..."
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <Button type="submit" size="sm">
                <Send className="w-3.5 h-3.5" />
                {t('negotiation.sendCounterproposal')}
              </Button>
            </form>
          </Card>

          {/* History */}
          <Card title="Negotiation History">
            <div className="space-y-3">
              {negotiation.entries?.map((entry) => (
                <div key={entry._id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                    <span className="font-semibold text-navy-900">
                      {entry.actorId?.name || entry.actorRole} ({entry.actionType.replace(/_/g, ' ')})
                    </span>
                    <span>{new Date(entry.createdAt).toLocaleString()}</span>
                  </div>
                  {entry.message && <p className="text-slate-700">{entry.message}</p>}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column: Government Permission Tracking & Final Schedule */}
        <div className="space-y-6">
          <Card title={t('negotiation.permissionTitle')} action={<StatusBadge status={permission?.status} />}>
            <Alert type="info" className="mb-4 text-xs">
              {t('negotiation.permissionDisclaimer')}
            </Alert>

            <form onSubmit={handleUpdatePermission} className="space-y-3">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={permForm.permissionRequired}
                  onChange={(e) => setPermForm({ ...permForm, permissionRequired: e.target.checked })}
                />
                External Permission Required
              </label>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Permission Status</label>
                <select
                  value={permForm.status}
                  onChange={(e) => setPermForm({ ...permForm, status: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  <option value="not_required">Not Required</option>
                  <option value="pending_submission">Pending Submission</option>
                  <option value="submitted_externally">Submitted Externally</option>
                  <option value="under_review">Under Review</option>
                  <option value="additional_info_required">Additional Info Required</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Responsible Authority</label>
                <input
                  value={permForm.responsibleAuthority}
                  onChange={(e) => setPermForm({ ...permForm, responsibleAuthority: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">External Reference Number</label>
                <input
                  value={permForm.externalReferenceNumber}
                  onChange={(e) => setPermForm({ ...permForm, externalReferenceNumber: e.target.value })}
                  placeholder="e.g. DEO-CBE-2026-0418"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Supporting Document (PDF/PNG/JPG)</label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => setPermFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-600"
                />
              </div>

              <Button type="submit" size="sm" variant="outline" className="w-full">
                Update Permission Record
              </Button>
            </form>
          </Card>

          <Card title="Final Programme Confirmation">
            {!permissionResolved && (
              <div className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3 mb-3">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{t('negotiation.permissionBlocked')}</span>
              </div>
            )}
            <Button
              onClick={handleScheduleSession}
              disabled={!canSchedule}
              variant="primary"
              className="w-full"
            >
              <Calendar className="w-4 h-4" />
              {t('negotiation.scheduleSession')}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
