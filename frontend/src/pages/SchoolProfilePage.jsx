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
  name: z.string().min(2, 'School name is required'),
  nameTa: z.string().optional(),
  udiseCode: z.string().optional(),
  category: z.enum(['Primary', 'Middle', 'High School', 'Higher Secondary', 'Model School']),
  address: z.string().min(5, 'Address is required'),
  district: z.string().min(2),
  blockOrZone: z.string().optional(),
  area: z.string().optional(),
  pincode: z.string().optional(),
  officialEmail: z.string().email().optional().or(z.literal('')),
  officePhone: z.string().optional(),
  facilitiesText: z.string().optional(),
  studentStrength: z.coerce.number().int().min(1),
  repName: z.string().min(2, 'Representative name is required'),
  repDesignation: z.string().optional(),
});

export function SchoolProfilePage() {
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
      category: 'Higher Secondary',
      studentStrength: 400,
    },
  });

  useEffect(() => {
    api
      .get('/schools/me')
      .then((res) => {
        const s = res.data.data.school;
        if (s) {
          setStatus(s.verificationStatus);
          reset({
            name: s.name,
            nameTa: s.nameTa || '',
            udiseCode: s.udiseCode || '',
            category: s.category,
            address: s.address,
            district: s.district,
            blockOrZone: s.blockOrZone || '',
            area: s.location?.area || '',
            pincode: s.location?.pincode || '',
            officialEmail: s.contactInfo?.officialEmail || '',
            officePhone: s.contactInfo?.officePhone || '',
            facilitiesText: (s.availableFacilities || []).join(', '),
            studentStrength: s.studentStrength || 400,
            repName: s.authorisedRepresentatives?.[0]?.name || '',
            repDesignation: s.authorisedRepresentatives?.[0]?.designation || '',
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
        udiseCode: values.udiseCode,
        category: values.category,
        address: values.address,
        district: values.district,
        blockOrZone: values.blockOrZone,
        location: { area: values.area, pincode: values.pincode },
        contactInfo: { officialEmail: values.officialEmail, officePhone: values.officePhone },
        availableFacilities: values.facilitiesText
          ? values.facilitiesText.split(',').map((f) => f.trim()).filter(Boolean)
          : [],
        studentStrength: values.studentStrength,
        authorisedRepresentatives: [
          {
            name: values.repName,
            designation: values.repDesignation || 'Coordinator',
            officialEmail: values.officialEmail,
          },
        ],
      };
      const res = await api.put('/schools/me', payload);
      setStatus(res.data.data.school.verificationStatus);
      setMessage(t('common.successSaved'));
    } catch (err) {
      setError(err.friendlyMessage || t('common.errorGeneric'));
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-navy-900">{t('nav.schoolProfile')}</h1>
        {status && <StatusBadge status={status} />}
      </div>

      {message && <Alert type="success">{message}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">School Name (English)</label>
              <input {...register('name')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">School Name (தமிழ்)</label>
              <input {...register('nameTa')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">UDISE Code</label>
              <input {...register('udiseCode')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">School Category</label>
              <select {...register('category')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white">
                <option value="Primary">Primary</option>
                <option value="Middle">Middle</option>
                <option value="High School">High School</option>
                <option value="Higher Secondary">Higher Secondary</option>
                <option value="Model School">Model School</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
            <input {...register('address')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address.message}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">District</label>
              <input {...register('district')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Area / Block</label>
              <input {...register('area')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Student Strength</label>
              <input type="number" {...register('studentStrength')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Authorised Representative</label>
              <input {...register('repName')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              {errors.repName && <p className="text-xs text-red-600 mt-1">{errors.repName.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Official Email</label>
              <input type="email" {...register('officialEmail')} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Available Facilities (comma-separated)
            </label>
            <input
              {...register('facilitiesText')}
              placeholder="Projector, Computer Lab, Auditorium"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <Button type="submit" loading={isSubmitting}>
            {t('common.save')}
          </Button>
        </form>
      </Card>
    </div>
  );
}
