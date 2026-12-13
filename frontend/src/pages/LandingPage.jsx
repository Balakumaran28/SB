import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Building2, GraduationCap, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { LanguageSwitcher } from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';
import { getRoleHomePath } from '../components/layout/ProtectedRoute';

export function LandingPage() {
  const { t } = useTranslation();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-navy-800 text-white flex items-center justify-center font-bold text-sm">
              SB
            </div>
            <div>
              <span className="font-bold text-navy-900 text-base block leading-tight">
                {t('appName')}
              </span>
              <span className="text-xs text-slate-500 block leading-tight">
                {t('tagline')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            {user ? (
              <Link
                to={getRoleHomePath(user.role)}
                className="px-4 py-2 rounded-lg bg-navy-800 text-white text-sm font-medium hover:bg-navy-900"
              >
                {t('nav.dashboard')}
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg bg-navy-800 text-white text-sm font-medium hover:bg-navy-900 hidden sm:inline-flex"
                >
                  {t('nav.register')}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-white border-b border-slate-200 py-14 sm:py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200 mb-5">
              {t('landing.badge')}
            </span>
            <h1 className="text-3xl sm:text-5xl font-bold text-navy-900 tracking-tight leading-tight">
              {t('landing.heroTitle')}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
              {t('landing.heroSubtitle')}
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-navy-800 text-white font-medium hover:bg-navy-900"
              >
                <span>{t('landing.getStarted')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-lg border border-slate-300 bg-white text-slate-700 font-medium hover:bg-slate-50"
              >
                {t('landing.signIn')}
              </Link>
            </div>
          </div>
        </section>

        {/* Stakeholder Cards */}
        <section className="py-14 max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="text-xl sm:text-2xl font-bold text-navy-900 text-center mb-8">
            {t('landing.rolesTitle')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-navy-50 text-navy-800 flex items-center justify-center mb-4">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-navy-900 mb-2">
                {t('landing.roleSchoolTitle')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t('landing.roleSchoolDesc')}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-navy-900 mb-2">
                {t('landing.roleCollegeTitle')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t('landing.roleCollegeDesc')}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-slate-100 text-navy-800 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-navy-900 mb-2">
                {t('landing.roleGovTitle')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t('landing.roleGovDesc')}
              </p>
            </div>
          </div>

          {/* Ecosystem Acknowledgement */}
          <div className="mt-10 bg-navy-900 text-white rounded-xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center gap-4">
            <CheckCircle2 className="w-7 h-7 text-teal-400 shrink-0" />
            <div>
              <h3 className="text-base font-semibold">{t('landing.acknowledgementTitle')}</h3>
              <p className="text-sm text-navy-100 mt-1 leading-relaxed">
                {t('landing.acknowledgementBody')}
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        SB (SchoolBridge) — Coimbatore Government School Programme Coordination Platform
      </footer>
    </div>
  );
}
