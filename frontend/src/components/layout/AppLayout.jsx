import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  FileText,
  BookOpen,
  Handshake,
  Calendar,
  Building2,
  Users,
  ShieldCheck,
  Settings,
  Bell,
  LogOut,
  Menu,
  X,
  Globe,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { getRoleHomePath } from './ProtectedRoute';

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const current = i18n.language?.startsWith('ta') ? 'ta' : 'en';

  const toggleLanguage = () => {
    const next = current === 'en' ? 'ta' : 'en';
    i18n.changeLanguage(next);
  };

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label="Switch language"
      data-testid="language-switcher"
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
    >
      <Globe className="w-3.5 h-3.5 text-teal-600" />
      <span>{current === 'en' ? 'தமிழ்' : 'English'}</span>
    </button>
  );
}

export function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    if (user) {
      api
        .get('/notifications?limit=1')
        .then((res) => {
          if (active) setUnreadCount(res.data.data.unreadCount || 0);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [user]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItemsByRole = {
    school_management: [
      { to: '/school/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
      { to: '/requests', label: t('nav.requests'), icon: FileText },
      { to: '/offerings', label: t('nav.offerings'), icon: BookOpen },
      { to: '/proposals', label: t('nav.proposals'), icon: Handshake },
      { to: '/sessions', label: t('nav.sessions'), icon: Calendar },
      { to: '/school/profile', label: t('nav.schoolProfile'), icon: Building2 },
    ],
    college_management: [
      { to: '/college/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
      { to: '/requests', label: t('nav.requests'), icon: FileText },
      { to: '/offerings', label: t('nav.offerings'), icon: BookOpen },
      { to: '/proposals', label: t('nav.proposals'), icon: Handshake },
      { to: '/sessions', label: t('nav.sessions'), icon: Calendar },
      { to: '/college/clubs', label: t('nav.clubs'), icon: Users },
      { to: '/college/profile', label: t('nav.collegeProfile'), icon: GraduationCap },
    ],
    government_oversight: [
      { to: '/oversight/dashboard', label: t('nav.oversight'), icon: ShieldCheck },
      { to: '/requests', label: t('nav.requests'), icon: FileText },
      { to: '/sessions', label: t('nav.sessions'), icon: Calendar },
    ],
    platform_admin: [
      { to: '/admin/dashboard', label: t('nav.admin'), icon: Settings },
      { to: '/oversight/dashboard', label: t('nav.oversight'), icon: ShieldCheck },
      { to: '/requests', label: t('nav.requests'), icon: FileText },
      { to: '/proposals', label: t('nav.proposals'), icon: Handshake },
      { to: '/sessions', label: t('nav.sessions'), icon: Calendar },
    ],
  };

  const navItems = navItemsByRole[user?.role] || [];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 h-16 px-4 lg:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle navigation"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Link to={getRoleHomePath(user?.role)} className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-navy-800 text-white flex items-center justify-center font-bold text-sm">
              SB
            </div>
            <div className="hidden sm:block">
              <span className="font-semibold text-navy-900 text-sm block leading-tight">
                {t('appName')}
              </span>
              <span className="text-[11px] text-slate-500 block leading-tight">
                Coimbatore District
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <Link
            to="/notifications"
            className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label={t('nav.notifications')}
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-teal-600 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>
          <div className="hidden md:flex flex-col items-end text-right">
            <span className="text-xs font-semibold text-navy-900">{user?.name}</span>
            <span className="text-[11px] text-slate-500 capitalize">
              {user?.role?.replace(/_/g, ' ')}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            data-testid="logout-btn"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-200"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t('nav.logout')}</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-20 w-64 bg-white border-r border-slate-200 pt-20 lg:pt-5 pb-6 px-3 transition-transform duration-200 ease-in-out`}
        >
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-navy-800 text-white'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-navy-900'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
