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

const DEMO_ACCOUNTS = [
  { label: 'School (Demo 1)', email: 'school1@schoolbridge.demo', password: 'Demo@Password123' },
  { label: 'School (Demo 2)', email: 'school2@schoolbridge.demo', password: 'Demo@Password123' },
  { label: 'College (Demo 1)', email: 'college1@schoolbridge.demo', password: 'Demo@Password123' },
  { label: 'College (Demo 2)', email: 'college2@schoolbridge.demo', password: 'Demo@Password123' },
  { label: 'Gov Oversight (Demo)', email: 'oversight@schoolbridge.demo', password: 'Demo@Password123' },
  { label: 'Platform Admin (Demo)', email: 'admin@schoolbridge.demo', password: 'Demo@Password123' },
];

export function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const schema = z.object({
    email: z.string().email(t('validation.invalidEmail')),
    password: z.string().min(1, t('validation.required')),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const user = await login(values.email, values.password);
      navigate(getRoleHomePath(user.role), { replace: true });
    } catch (err) {
      setServerError(err.friendlyMessage || t('common.errorGeneric'));
    }
  };

  const fillDemo = (acc) => {
    setValue('email', acc.email);
    setValue('password', acc.password);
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
        <h1 className="text-xl font-bold text-navy-900">{t('auth.loginTitle')}</h1>
        <p className="text-sm text-slate-500 mt-1">{t('auth.loginSubtitle')}</p>

        {serverError && (
          <Alert type="error" className="mt-4">
            {serverError}
          </Alert>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
              {t('auth.email')}
            </label>
            <input
              id="email"
              type="email"
              {...register('email')}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
              placeholder="name@institution.edu"
            />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                {t('auth.password')}
              </label>
              <Link to="/forgot-password" className="text-xs text-teal-700 hover:underline">
                {t('auth.forgotPassword')}
              </Link>
            </div>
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
            {t('nav.login')}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="text-teal-700 font-medium hover:underline">
            {t('nav.register')}
          </Link>
        </p>

        {/* Demo Account Quick Fill */}
        <div className="mt-6 pt-5 border-t border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
            {t('auth.demoAccounts')}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => fillDemo(acc)}
                className="text-left px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-navy-800 truncate"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
