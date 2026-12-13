import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { getRoleHomePath } from '../components/layout/ProtectedRoute';
import { LanguageSwitcher } from '../components/layout/AppLayout';
import { Button } from '../components/ui/Button';
import { Alert } from '../components/ui/FeedbackUI';

export function RegisterPage() {
  const { t } = useTranslation();
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const schema = z.object({
    name: z.string().min(2, t('validation.required')),
    email: z.string().email(t('validation.invalidEmail')),
    password: z.string().min(8, t('validation.minPassword')),
    role: z.enum(['school_management', 'college_management']),
    designation: z.string().optional(),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: 'school_management' },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const user = await registerUser(values);
      navigate(getRoleHomePath(user.role), { replace: true });
    } catch (err) {
      setServerError(err.friendlyMessage || t('common.errorGeneric'));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="sm:mx-auto sm:w-full sm:max-w-md mb-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-navy-800 text-white flex items-center justify-center font-bold text-sm">
            SB
          </div>
          <span className="font-bold text-navy-900">{t('appName')}</span>
        </Link>
        <LanguageSwitcher />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8">
        <h1 className="text-xl font-bold text-navy-900">{t('auth.registerTitle')}</h1>
        <p className="text-sm text-slate-500 mt-1">{t('auth.registerSubtitle')}</p>

        {serverError && (
          <Alert type="error" className="mt-4">
            {serverError}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-slate-700 mb-1">
              {t('auth.role')}
            </label>
            <select
              id="role"
              {...register('role')}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-navy-700"
            >
              <option value="school_management">{t('auth.roleSchool')}</option>
              <option value="college_management">{t('auth.roleCollege')}</option>
            </select>
          </div>

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
              {t('auth.name')}
            </label>
            <input
              id="name"
              type="text"
              {...register('name')}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
            />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="designation" className="block text-sm font-medium text-slate-700 mb-1">
              {t('auth.designation')}
            </label>
            <input
              id="designation"
              type="text"
              {...register('designation')}
              placeholder="Headmaster / Faculty Coordinator"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
              {t('auth.email')}
            </label>
            <input
              id="email"
              type="email"
              {...register('email')}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
            />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
              {t('auth.password')}
            </label>
            <input
              id="password"
              type="password"
              {...register('password')}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
            />
            {errors.password && (
              <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" loading={isSubmitting} className="w-full">
            {t('nav.register')}
          </Button>
        </form>

        <Alert type="info" className="mt-5 text-xs">
          {t('auth.govNote')}
        </Alert>

        <p className="mt-4 text-center text-sm text-slate-600">
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="text-teal-700 font-medium hover:underline">
            {t('nav.login')}
          </Link>
        </p>
      </div>
    </div>
  );
}
