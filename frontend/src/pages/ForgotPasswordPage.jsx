import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../services/api';
import { Button } from '../components/ui/Button';
import { Alert } from '../components/ui/FeedbackUI';

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState('request');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.data.message);
      if (res.data.data.resetToken) {
        setToken(res.data.data.resetToken);
      }
      setStep('reset');
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/reset-password', { token, newPassword });
      setMessage(res.data.data.message);
      setStep('done');
    } catch (err) {
      setError(err.friendlyMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="sm:mx-auto sm:w-full sm:max-w-md bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8">
        <h1 className="text-xl font-bold text-navy-900">{t('auth.forgotPassword')}</h1>
        {message && <Alert type="success" className="mt-4">{message}</Alert>}
        {error && <Alert type="error" className="mt-4">{error}</Alert>}

        {step === 'request' && (
          <form onSubmit={handleRequest} className="mt-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {t('auth.email')}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <Button type="submit" loading={loading} className="w-full">
              {t('common.submit')}
            </Button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="mt-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Recovery Token
              </label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <Button type="submit" loading={loading} className="w-full">
              Reset Password
            </Button>
          </form>
        )}

        <div className="mt-5 text-center">
          <Link to="/login" className="text-sm text-teal-700 hover:underline">
            {t('nav.login')}
          </Link>
        </div>
      </div>
    </div>
  );
}
