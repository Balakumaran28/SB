import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Users, ClipboardCheck, Star } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/Badge';
import { Alert, Spinner } from '../components/ui/FeedbackUI';

export function SessionDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { t } = useTranslation();

  const [session, setSession] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [volunteersText, setVolunteersText] = useState('');
  const [attForm, setAttForm] = useState({
    approximateStudentCount: 50,
    volunteersPresentCount: 5,
    notes: '',
  });
  const [reportForm, setReportForm] = useState({
    summary: '',
    topicsCovered: '',
    outcomes: '',
  });
  const [fbForm, setFbForm] = useState({
    rating: 5,
    comments: '',
  });

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/execution/${id}`);
      const s = res.data.data.session;
      setSession(s);
      setAttendance(res.data.data.attendance);
      setFeedbacks(res.data.data.feedbacks || []);
      if (s.assignedVolunteers?.length) {
        setVolunteersText(s.assignedVolunteers.map((v) => v.name).join(', '));
      }
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAssignVolunteers = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const list = volunteersText
        .split(',')
        .map((name) => name.trim())
        .filter(Boolean)
        .map((name) => ({ name, role: 'Student Volunteer' }));
      await api.patch(`/sessions/${id}`, { assignedVolunteers: list });
      setSuccess('Volunteers updated.');
      load();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  const handleRecordAttendance = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post(`/execution/${id}/attendance`, {
        approximateStudentCount: Number(attForm.approximateStudentCount),
        volunteersPresentCount: Number(attForm.volunteersPresentCount),
        notes: attForm.notes,
      });
      setSuccess('Attendance recorded.');
      load();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post(`/execution/${id}/completion-report`, reportForm);
      setSuccess('Completion report submitted.');
      load();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  const handleSchoolConfirm = async () => {
    setError('');
    setSuccess('');
    try {
      await api.post(`/execution/${id}/confirm-completion`);
      setSuccess('Programme completion confirmed by school.');
      load();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post(`/execution/${id}/feedback`, {
        rating: Number(fbForm.rating),
        comments: fbForm.comments,
      });
      setSuccess('Feedback submitted.');
      load();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  if (loading) return <Spinner />;
  if (!session) return <Alert type="error">{error || 'Session not found'}</Alert>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">{session.title}</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {new Date(session.scheduledDate).toLocaleDateString()} • {session.startTime} - {session.endTime} • {session.venue}
          </p>
        </div>
        <StatusBadge status={session.status} />
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Volunteers */}
        <Card title="Volunteer Assignment" action={<Users className="w-4 h-4 text-slate-400" />}>
          <form onSubmit={handleAssignVolunteers} className="space-y-3">
            <label className="block text-xs font-medium text-slate-700">
              Assigned Volunteers (comma-separated names)
            </label>
            <input
              value={volunteersText}
              onChange={(e) => setVolunteersText(e.target.value)}
              placeholder="Divya K., Arjun M., Karthik S."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <Button type="submit" size="sm" variant="outline">
              Save Volunteers
            </Button>
          </form>
        </Card>

        {/* Attendance */}
        <Card title="Programme Attendance" action={<ClipboardCheck className="w-4 h-4 text-slate-400" />}>
          {attendance && (
            <div className="mb-3 p-3 bg-teal-50 border border-teal-200 rounded-lg text-xs text-teal-900">
              Recorded: ~{attendance.approximateStudentCount} students, {attendance.volunteersPresentCount} volunteers
            </div>
          )}
          <form onSubmit={handleRecordAttendance} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Approx. Students</label>
                <input
                  type="number"
                  min={0}
                  value={attForm.approximateStudentCount}
                  onChange={(e) => setAttForm({ ...attForm, approximateStudentCount: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Volunteers Present</label>
                <input
                  type="number"
                  min={0}
                  value={attForm.volunteersPresentCount}
                  onChange={(e) => setAttForm({ ...attForm, volunteersPresentCount: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                />
              </div>
            </div>
            <Button type="submit" size="sm" variant="secondary">
              Record Attendance
            </Button>
          </form>
        </Card>

        {/* Completion Report */}
        <Card title="Completion Report & Verification">
          {session.completionReport?.summary ? (
            <div className="space-y-2 text-sm">
              <p className="text-slate-700">{session.completionReport.summary}</p>
              <p className="text-xs text-slate-500">
                School Confirmed: {session.schoolCompletionConfirmed ? 'Yes' : 'Pending'}
              </p>
              {user?.role === 'school_management' && !session.schoolCompletionConfirmed && (
                <Button size="sm" onClick={handleSchoolConfirm}>
                  <CheckCircle2 className="w-4 h-4" />
                  Confirm Programme Completion
                </Button>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmitReport} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Session Summary</label>
                <textarea
                  required
                  minLength={10}
                  rows={3}
                  value={reportForm.summary}
                  onChange={(e) => setReportForm({ ...reportForm, summary: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Key Outcomes</label>
                <input
                  value={reportForm.outcomes}
                  onChange={(e) => setReportForm({ ...reportForm, outcomes: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <Button type="submit" size="sm">
                Submit Completion Report
              </Button>
            </form>
          )}
        </Card>

        {/* Feedback */}
        <Card title="Programme Feedback" action={<Star className="w-4 h-4 text-amber-500" />}>
          <form onSubmit={handleFeedback} className="space-y-3 mb-4">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Rating (1-5)</label>
                <select
                  value={fbForm.rating}
                  onChange={(e) => setFbForm({ ...fbForm, rating: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} / 5</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Comments</label>
                <input
                  required
                  minLength={5}
                  value={fbForm.comments}
                  onChange={(e) => setFbForm({ ...fbForm, comments: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                />
              </div>
            </div>
            <Button type="submit" size="sm" variant="outline">
              {t('common.submit')} Feedback
            </Button>
          </form>

          {feedbacks.length > 0 && (
            <div className="space-y-2 border-t border-slate-100 pt-3">
              {feedbacks.map((fb) => (
                <div key={fb._id} className="text-xs bg-slate-50 p-2.5 rounded-lg">
                  <span className="font-semibold text-navy-900">
                    {fb.submittedByRole.replace('_', ' ')} — {fb.rating}/5:
                  </span>{' '}
                  <span className="text-slate-700">{fb.comments}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
