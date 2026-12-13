import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../services/api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/Badge';
import { Alert, Spinner } from '../components/ui/FeedbackUI';

export function AdminDashboard() {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [schools, setSchools] = useState([]);
  const [institutions, setInstitutions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCat, setNewCat] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadAll = useCallback(async () => {
    try {
      const [uRes, sRes, iRes, cRes] = await Promise.all([
        api.get('/admin/users?limit=25'),
        api.get('/schools?limit=25'),
        api.get('/institutions?limit=25'),
        api.get('/admin/categories'),
      ]);
      setUsers(uRes.data.data.items || []);
      setSchools(sRes.data.data.items || []);
      setInstitutions(iRes.data.data.items || []);
      setCategories(cRes.data.data.categories || []);
    } catch {
      // handled
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const verifyOrg = async (type, id, verificationStatus) => {
    await api.post('/admin/verify-organisation', { type, id, verificationStatus });
    setMessage(`Organisation ${verificationStatus}.`);
    loadAll();
  };

  const addCategory = async (e) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    await api.post('/admin/categories', { name: newCat.trim() });
    setNewCat('');
    loadAll();
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">{t('nav.admin')}</h1>
      {message && <Alert type="success">{message}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="School Verification">
          <div className="divide-y divide-slate-100">
            {schools.map((s) => (
              <div key={s._id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-navy-900">{s.name}</p>
                  <p className="text-xs text-slate-500">{s.district} • {s.category}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={s.verificationStatus} />
                  {s.verificationStatus !== 'verified' && (
                    <Button size="sm" variant="secondary" onClick={() => verifyOrg('school', s._id, 'verified')}>
                      Verify
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="College Verification">
          <div className="divide-y divide-slate-100">
            {institutions.map((i) => (
              <div key={i._id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-navy-900">{i.name}</p>
                  <p className="text-xs text-slate-500">{i.district} • {i.institutionType}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={i.verificationStatus} />
                  {i.verificationStatus !== 'verified' && (
                    <Button size="sm" variant="secondary" onClick={() => verifyOrg('institution', i._id, 'verified')}>
                      Verify
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Platform Categories">
          <form onSubmit={addCategory} className="flex gap-2 mb-4">
            <input
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder="New category name..."
              className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
            />
            <Button type="submit" size="sm">Add</Button>
          </form>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <span key={c._id} className="px-3 py-1 rounded-full bg-slate-100 text-xs font-medium text-slate-800">
                {c.name}
              </span>
            ))}
          </div>
        </Card>

        <Card title="User Accounts">
          <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
            {users.map((u) => (
              <div key={u._id} className="py-2 flex items-center justify-between text-xs">
                <div>
                  <p className="font-medium text-navy-900">{u.name}</p>
                  <p className="text-slate-500">{u.email} • {u.role}</p>
                </div>
                <StatusBadge status={u.verificationStatus} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
