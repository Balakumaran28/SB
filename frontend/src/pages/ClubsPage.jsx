import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Trash2, Users } from 'lucide-react';
import { api } from '../services/api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Alert, EmptyState, Spinner } from '../components/ui/FeedbackUI';

export function ClubsPage() {
  const { t } = useTranslation();
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    nameTa: '',
    description: '',
    expertiseText: '',
    volunteerCapacity: 15,
    studentLeadName: '',
    facultyAdvisorName: '',
  });

  const loadClubs = useCallback(async () => {
    setLoading(true);
    try {
      const instRes = await api.get('/institutions/me');
      const inst = instRes.data.data.institution;
      if (inst) {
        const res = await api.get(`/clubs?institutionId=${inst._id}`);
        setClubs(res.data.data.items || []);
      }
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClubs();
  }, [loadClubs]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/clubs', {
        name: form.name,
        nameTa: form.nameTa,
        description: form.description,
        expertiseCategories: form.expertiseText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        volunteerCapacity: Number(form.volunteerCapacity),
        studentLeadName: form.studentLeadName,
        facultyAdvisorName: form.facultyAdvisorName,
      });
      setModalOpen(false);
      setForm({
        name: '',
        nameTa: '',
        description: '',
        expertiseText: '',
        volunteerCapacity: 15,
        studentLeadName: '',
        facultyAdvisorName: '',
      });
      loadClubs();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/clubs/${id}`);
      loadClubs();
    } catch (err) {
      setError(err.friendlyMessage);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-navy-900">{t('nav.clubs')}</h1>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="w-4 h-4" />
          Register Club
        </Button>
      </div>

      {error && <Alert type="error">{error}</Alert>}

      {clubs.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No clubs registered yet"
          description="Register student clubs or NSS units to coordinate school outreach programmes."
          action={
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="w-4 h-4" />
              Register Club
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {clubs.map((club) => (
            <Card
              key={club._id}
              title={club.name}
              subtitle={club.nameTa}
              action={
                <button
                  type="button"
                  onClick={() => handleDelete(club._id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                  aria-label="Remove club"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              }
            >
              <p className="text-sm text-slate-600 mb-3">{club.description}</p>
              <div className="text-xs text-slate-500 space-y-1">
                <p>Student Lead: <span className="font-medium text-slate-700">{club.studentLeadName || '—'}</span></p>
                <p>Faculty Advisor: <span className="font-medium text-slate-700">{club.facultyAdvisorName || '—'}</span></p>
                <p>Volunteer Capacity: <span className="font-medium text-slate-700">{club.volunteerCapacity}</span></p>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Register Student Club / Society">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Club Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Student Lead</label>
              <input
                value={form.studentLeadName}
                onChange={(e) => setForm({ ...form, studentLeadName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Volunteer Capacity</label>
              <input
                type="number"
                min={1}
                value={form.volunteerCapacity}
                onChange={(e) => setForm({ ...form, volunteerCapacity: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit">{t('common.submit')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
