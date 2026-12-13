import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { api } from '../services/api';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/Badge';
import { Alert, Spinner } from '../components/ui/FeedbackUI';

export function OversightDashboard() {
  const { t } = useTranslation();
  const [summary, setSummary] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/oversight/summary'),
      api.get('/permissions?limit=10'),
      api.get('/oversight/audit-logs?limit=10'),
    ])
      .then(([sumRes, permRes, auditRes]) => {
        setSummary(sumRes.data.data);
        setPermissions(permRes.data.data.items || []);
        setAuditLogs(auditRes.data.data.items || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const m = summary?.metrics || {};

  const kpis = [
    { label: t('dashboard.registeredSchools'), value: m.registeredSchools ?? 0 },
    { label: t('dashboard.registeredColleges'), value: m.registeredColleges ?? 0 },
    { label: t('dashboard.schoolRequests'), value: m.publishedRequests ?? 0 },
    { label: t('dashboard.activeProposals'), value: m.activeProposals ?? 0 },
    { label: t('dashboard.confirmedSessions'), value: m.confirmedSessions ?? 0 },
    { label: t('dashboard.completedProgrammes'), value: m.completedProgrammes ?? 0 },
    { label: t('dashboard.pendingPermissions'), value: m.pendingPermissionRecords ?? 0 },
    { label: t('dashboard.delayedCollaborations'), value: m.delayedCollaborationsCount ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">{t('nav.oversight')}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Coimbatore District Monitoring — Real-time database metrics
        </p>
      </div>

      <Alert type="info">
        Oversight view provides read-only monitoring of participating institutions, permission records, and collaboration timelines.
      </Alert>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {kpis.map((item) => (
          <Card key={item.label} className="!p-4">
            <p className="text-xs text-slate-500">{item.label}</p>
            <p className="text-2xl font-bold text-navy-900 mt-1">{item.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Requests by Category">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.requestsByCategory || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#102a43" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Permission Records">
          {permissions.length === 0 ? (
            <p className="text-sm text-slate-500">{t('common.noData')}</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {permissions.map((p) => (
                <div key={p._id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-medium text-navy-900">{p.schoolId?.name}</p>
                    <p className="text-xs text-slate-500">
                      {p.responsibleAuthority} {p.externalReferenceNumber ? `• Ref: ${p.externalReferenceNumber}` : ''}
                    </p>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card title="Recent Audit History">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4">Action</th>
                <th className="py-2 pr-4">Resource</th>
                <th className="py-2 pr-4">Actor</th>
                <th className="py-2">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <tr key={log._id}>
                  <td className="py-2 pr-4 font-medium text-navy-900">{log.action}</td>
                  <td className="py-2 pr-4">{log.resourceType}</td>
                  <td className="py-2 pr-4">{log.actorId?.name || log.actorRole}</td>
                  <td className="py-2 text-slate-500">{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
