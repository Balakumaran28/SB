import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { api } from '../services/api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/Badge';
import { Alert, Spinner } from '../components/ui/FeedbackUI';

const schema = z.object({
  name: z.string().min(2),
  nameTa: z.string().optional(),
  institutionType: z.enum(['Engineering College', 'Arts & Science College', 'Polytechnic', 'University', 'Other']),
  aisheCode: z.string().optional(),
  address: z.string().min(5),
  district: z.string().min(2),
  coordinatorName: z.string().min(2),
  coordinatorDept: z.string().optional(),
  coordinatorEmail: z.string().email().optional().or(z.literal('')),
  expertiseText: z.string().optional(),
  volunteerCapacity: z.coerce.number().int().min(1),
  serviceAreasText: z.string().optional(),
});

export function CollegeProfilePage() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      district: 'Coimbatore',
      institutionType: 'Engineering College',
      volunteerCapacity: 25,
    },
  });

  useEffect(() => {
    api
      .get('/institutions/me')
      .then((res) => {
        const inst = res.data.data.institution;
        if (inst) {
          setStatus(inst.verificationStatus);
          reset({
            name: inst.name,
            nameTa: inst.nameTa || '',
            institutionType: inst.institutionType,
            aisheCode: inst.aisheCode || '',
            address: inst.address,
            district: inst.district,
            coordinatorName: inst.facultyCoordinator?.name || '',
            coordinatorDept: inst.facultyCoordinator?.department || '',
            coordinatorEmail: inst.facultyCoordinator?.officialEmail || '',
            expertiseText: (inst.expertiseCategories || []).join(', '),
            volunteerCapacity: inst.volunteerCapacity || 25,
            serviceAreasText: (inst.serviceAreas || []).join(', '),
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [reset]);

  const onSubmit = async (values) => {
    setMessage('');
    setError('');
    try {
      const payload = {
        name: values.name,
        nameTa: values.nameTa,
        institutionType: values.institutionType,
        aisheCode: values.aisheCode,
        address: values.address,
        district: values.district,
        facultyCoordinator: {
          name: values.coordinatorName,
          department: values.coordinatorDept,
          officialEmail: values.coordinatorEmail,
        },
        expertiseCategories: values.expertiseText
          ? values.expertiseText.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        volunteerCapacity: values.volunteerCapacity,
        serviceAreas: values.serviceAreasText
          ? values.serviceAreasText.split(',').map((s) => s.trim()).filter(Boolean)
          : ['Coimbatore'],
      };
      const res = await api.put('/institutions/me', payload);
      setStatus(res.data.data.institution.verificationStatus);
      setMessage(t('common.successSaved'));
    } catch (err) {
      setError(err.friendlyMessage || t('common.errorGeneric'));
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-navy-900">{t('nav.collegeProfile')}</h1>
        {status && <StatusBadge status={status} />}
      </div>

      {message && <Alert type="success">{message}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Institution Name</label>
              <input {...register('name')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Institution Name (தமிழ்)</label>
              <input {...register('nameTa')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Institution Type</label>
              <select {...register('institutionType')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
                <option value="Engineering College">Engineering College</option>
                <option value="Arts & Science College">Arts & Science College</option>
                <option value="Polytechnic">Polytechnic</option>
                <option value="University">University</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Volunteer Capacity</label>
              <input type="number" {...register('volunteerCapacity')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
            <input {...register('address')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Faculty Coordinator</label>
              <input {...register('coordinatorName')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
              <input {...register('coordinatorDept')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Official Email</label>
              <input type="email" {...register('coordinatorEmail')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Expertise Categories (comma-separated)</label>
              <input {...register('expertiseText')} placeholder="AI & Digital Literacy, Robotics" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Service Areas</label>
              <input {...register('serviceAreasText')} placeholder="Coimbatore East, Peelamedu" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
          </div>

          <Button type="submit" loading={isSubmitting}>
            {t('common.save')}
          </Button>
        </form>
      </Card>
    </div>
  );
}
