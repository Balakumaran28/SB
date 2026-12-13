import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Handshake, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState, Spinner } from '../components/ui/FeedbackUI';

export function ProposalsPage() {
  const { t } = useTranslation();
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/proposals?limit=30')
      .then((res) => setProposals(res.data.data.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">{t('nav.proposals')}</h1>

      {proposals.length === 0 ? (
        <EmptyState
          icon={Handshake}
          title={t('common.noData')}
          description="Proposals from school requests or college offerings will appear here."
        />
      ) : (
        <div className="space-y-3">
          {proposals.map((prop) => (
            <Card key={prop._id} className="!p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <StatusBadge status={prop.status} />
                    <span className="text-xs text-slate-500">
                      {prop.initiatedBy === 'college_to_request' ? 'School Request' : 'College Offering'}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-navy-900">
                    {prop.requestId?.title || prop.offeringId?.title || 'Programme Collaboration'}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    School: <span className="font-medium">{prop.schoolId?.name}</span> • College:{' '}
                    <span className="font-medium">{prop.institutionId?.name}</span>
                  </p>
                </div>
                <Link to={`/negotiations/${prop._id}`}>
                  <Button size="sm" variant="primary">
                    Open Workspace <ArrowRight className="w-4 h-4" />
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
