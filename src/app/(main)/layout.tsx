'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { HeaderControls } from '@/components/layout/header-controls';
import { useAuthStore } from '@/stores';
import { useLogout } from '@/hooks';
import { useLang, useT } from '@/shared/i18n/LanguageProvider';
import {
  LayoutDashboard,
  Users,
  Shield,
  Key,
  Server,
  Building2,
  UserCircle,
  LogOut,
  Menu,
  X,
  Activity,
  Settings,
  ChevronDown,
  Wrench,
  Link2,
} from 'lucide-react';

interface NavItem {
  labelKey: string;
  href: string;
  icon: React.ElementType;
  children?: {
    labelKey: string;
    href: string;
    icon: React.ElementType;
  }[];
}

const navItems: NavItem[] = [
  { labelKey: 'nav.dashboard', href: '/dashboard' as const, icon: LayoutDashboard },
  {
    labelKey: 'nav.identity',
    href: '#',
    icon: Users,
    children: [
      { labelKey: 'nav.users', href: '/admin/users' as const, icon: Users },
      { labelKey: 'nav.sessions', href: '/admin/sessions' as const, icon: Activity },
    ],
  },
  {
    labelKey: 'nav.accessControl',
    href: '#',
    icon: Shield,
    children: [
      { labelKey: 'nav.roles', href: '/admin/roles' as const, icon: Shield },
      { labelKey: 'nav.permissions', href: '/admin/permissions' as const, icon: Key },
    ],
  },
  {
    labelKey: 'nav.tenancy',
    href: '#',
    icon: Building2,
    children: [
      { labelKey: 'nav.tenants', href: '/admin/tenants' as const, icon: Building2 },
    ],
  },
  {
    labelKey: 'nav.integrations',
    href: '#',
    icon: Server,
    children: [
      { labelKey: 'nav.serviceClients', href: '/admin/service-clients' as const, icon: Server },
      { labelKey: 'nav.oauthProviders', href: '/admin/oauth-providers' as const, icon: Key },
    ],
  },
  {
    labelKey: 'nav.system',
    href: '#',
    icon: Settings,
    children: [
      { labelKey: 'nav.settings', href: '/admin/settings' as const, icon: Settings },
      { labelKey: 'nav.loginLogs', href: '/admin/login-logs' as const, icon: Activity },
      { labelKey: 'nav.tools', href: '/admin/tools' as const, icon: Wrench },
    ],
  },
  {
    labelKey: 'nav.profile',
    href: '#',
    icon: UserCircle,
    children: [
      { labelKey: 'nav.myProfile', href: '/profile' as const, icon: UserCircle },
      { labelKey: 'nav.linkedAccounts', href: '/profile/linked-accounts' as const, icon: Link2 },
      { labelKey: 'nav.mySessions', href: '/profile/sessions' as const, icon: Activity },
    ],
  },
];

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const { mutate: logout } = useLogout();
  const { lang } = useLang();
  const { t } = useT();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>(['nav.profile']);
  const storeHydrated = useAuthStore((s) => s._hasHydrated);

  useEffect(() => {
    if (storeHydrated && (!isAuthenticated || !user)) {
      router.replace('/login');
    }
  }, [storeHydrated, isAuthenticated, user, router]);

  if (!storeHydrated || !isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground" suppressHydrationWarning>{t('auth.checking')}</p>
        </div>
      </div>
    );
  }

  const isAdminRoute = pathname.startsWith('/admin');
  const isAdminUser =
    user.roles.includes('admin') || user.roles.includes('super_admin');

  if (isAdminRoute && !isAdminUser) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive">{t('auth.accessDenied')}</h1>
          <p className="mt-2 text-muted-foreground">{t('auth.noPermission')}</p>
          <Button className="mt-4" onClick={() => router.push('/dashboard')}>
            {t('auth.goToDashboard')}
          </Button>
        </div>
      </div>
    );
  }

  const toggleExpanded = (labelKey: string) => {
    setExpandedItems((prev) =>
      prev.includes(labelKey)
        ? prev.filter((item) => item !== labelKey)
        : [...prev, labelKey]
    );
  };

  const isActive = (href: string) => {
    if (href === '#') return false;
    return pathname === href || pathname.startsWith(href + '/');
  };

  const renderNavItem = (item: NavItem, isMobile = false) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.includes(item.labelKey);
    const label = t(item.labelKey);

    if (hasChildren && item.children) {
      return (
        <div key={item.labelKey}>
          <button
            onClick={() => toggleExpanded(item.labelKey)}
            className={cn(
              'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            )}
          >
            <item.icon className="h-4 w-4" />
            <span className="flex-1 text-start">{label}</span>
            <ChevronDown
              className={cn(
                'h-4 w-4 transition-transform',
                isExpanded && 'rotate-180'
              )}
            />
          </button>
          {isExpanded && (
            <div className="ms-4 mt-1 space-y-1 border-s ps-3">
              {item.children.map((child) => (
                <Link
                  key={child.href}
                  href={child.href}
                  onClick={() => isMobile && setSidebarOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive(child.href)
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )}
                >
                  <child.icon className="h-4 w-4" />
                  {t(child.labelKey)}
                </Link>
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => isMobile && setSidebarOpen(false)}
        className={cn(
          'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          isActive(item.href)
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
        )}
      >
        <item.icon className="h-4 w-4" />
        {label}
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 z-50 flex w-64 flex-col bg-background transition-transform duration-300 lg:static lg:translate-x-0',
          lang === 'fa' ? 'right-0 border-l' : 'left-0 border-r',
          sidebarOpen
            ? 'translate-x-0'
            : lang === 'fa'
              ? 'translate-x-full'
              : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b px-6">
          <Link href="/dashboard" className="text-xl font-bold">
            Minisource
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {navItems.map((item) => renderNavItem(item))}
        </nav>

        <div className="border-t p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
              <UserCircle className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 truncate">
              <p className="truncate text-sm font-medium">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user?.email}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => logout()}
              title={t('header.logout')}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/95 px-6 backdrop-blur">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="flex-1" />

          <div className="flex items-center gap-3">
            {user?.roles.includes('admin') || user?.roles.includes('super_admin') ? (
              <span className="hidden rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary sm:inline-block">
                {t('header.admin')}
              </span>
            ) : null}
            <HeaderControls />
            <Button variant="ghost" size="sm" onClick={() => logout()}>
              <LogOut className="me-2 h-4 w-4" />
              <span className="hidden sm:inline">{t('header.logout')}</span>
            </Button>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
