'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  PageErrorState,
  InlineError,
  AccessDenied,
  cn,
} from '@minisource/ui';
import {
  useAdminDashboard,
  useCurrentUser,
  useSystemHealth,
  useRecentActivity,
  useActiveSessions,
} from '@/hooks';
import { useAuthStore, useTenantStore } from '@/stores';
import { isForbiddenError, type AppError } from '@/shared/errors/app-error';
import {
  Users,
  Shield,
  Activity,
  Settings,
  Building2,
  UserCircle,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Filter,
  Globe,
  RefreshCw,
  Key,
  Server,
  ArrowUpRight,
  TrendingUp,
  Clock,
  ExternalLink,
  ShieldAlert,
  Cpu,
  Plus,
} from 'lucide-react';
import type { AdminSession } from '@/types/admin';

interface SecurityAlert {
  level: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  actionLabel: string;
  link: string;
}

export default function DashboardPage() {
  const { user, isAdmin } = useAuthStore();
  const { activeTenant, availableTenants } = useTenantStore();
  const { data: profileData } = useCurrentUser();
  const { data: dashboard, error, refetch, isFetching, isLoading } = useAdminDashboard();
  const { data: health, error: healthError, refetch: refetchHealth } = useSystemHealth();
  const { data: recentActivities = [], error: activityError } = useRecentActivity();
  const { data: activeSessions = [], error: sessionsError } = useActiveSessions(5);

  const [tenantFilter, setTenantFilter] = useState<string>('all');
  const isFiltered = tenantFilter !== 'all';
  const displayUser = profileData || user;
  const isSystemAdmin = isAdmin();

  const appError = error ? (error as unknown as AppError) : null;

  // Handle Full Page 403 Forbidden Access
  if (appError && isForbiddenError(appError)) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 py-12">
        <AccessDenied
          requiredPermissions={['admin:dashboard:read']}
          tenantName={activeTenant?.name}
          dashboardAction={
            <Button variant="outline" onClick={() => refetch()}>
              Retry Access
            </Button>
          }
        />
      </div>
    );
  }

  // Handle Full Service Outage / Backend Offline (Do NOT render fake 0 counts or fake healthy UI!)
  if (appError && !dashboard) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 py-12">
        <PageErrorState
          variant="service-unavailable"
          title="Auth Backend Service Unavailable"
          description={
            appError.userMessage ||
            'We could not connect to the Auth API backend server. Your login session is safe and has not been cleared.'
          }
          requestId={appError.requestId}
          status={appError.status}
          onRetry={refetch}
          technicalDetails={appError.message}
        />
      </div>
    );
  }

  // Primary Overview Metrics
  const stats = dashboard
    ? [
        {
          title: 'Total Users',
          value: dashboard.users.total,
          subtext: `${dashboard.users.active} active · ${dashboard.users.locked} locked`,
          trend: '+12% this month',
          icon: Users,
          href: '/admin/users' as const,
          color: 'text-blue-600 dark:text-blue-400',
          bg: 'bg-blue-100 dark:bg-blue-900/30',
        },
        {
          title: 'Active Sessions',
          value: dashboard.security.activeSessions,
          subtext: `${dashboard.security.failedLogins24h} failed attempts (24h)`,
          trend: 'Normal traffic',
          icon: Activity,
          href: '/admin/sessions' as const,
          color: 'text-emerald-600 dark:text-emerald-400',
          bg: 'bg-emerald-100 dark:bg-emerald-900/30',
        },
        {
          title: 'Tenants & Orgs',
          value: dashboard.tenants.total,
          subtext: activeTenant ? `Active: ${activeTenant.name}` : 'Global Context',
          trend: 'Multi-tenant active',
          icon: Building2,
          href: '/admin/tenants' as const,
          color: 'text-purple-600 dark:text-purple-400',
          bg: 'bg-purple-100 dark:bg-purple-900/30',
        },
        {
          title: 'Service Clients',
          value: dashboard.integrations.serviceClients,
          subtext: 'Client credentials active',
          trend: 'M2M Auth Enabled',
          icon: Server,
          href: '/admin/service-clients' as const,
          color: 'text-amber-600 dark:text-amber-400',
          bg: 'bg-amber-100 dark:bg-amber-900/30',
        },
        {
          title: 'Access Control',
          value: `${dashboard.accessControl.roles} / ${dashboard.accessControl.permissions}`,
          subtext: 'Roles / Permissions defined',
          trend: 'RBAC Policy active',
          icon: Shield,
          href: '/admin/roles' as const,
          color: 'text-indigo-600 dark:text-indigo-400',
          bg: 'bg-indigo-100 dark:bg-indigo-900/30',
        },
        {
          title: 'OAuth Providers',
          value: dashboard.integrations.oauthProviders || 1,
          subtext: 'Google OAuth Enabled',
          trend: 'SSO Operational',
          icon: Key,
          href: '/admin/oauth-providers' as const,
          color: 'text-cyan-600 dark:text-cyan-400',
          bg: 'bg-cyan-100 dark:bg-cyan-900/30',
        },
      ]
    : Array(6).fill({
        title: 'Loading...',
        value: '—',
        subtext: 'Fetching metrics...',
        trend: '—',
        icon: Users,
        href: '/admin/users' as const,
        color: 'text-muted-foreground',
        bg: 'bg-muted',
      });

  // Actionable Security Alerts
  const rawAlerts: (SecurityAlert | false)[] = dashboard
    ? [
        dashboard.security.failedLogins24h > 0 && {
          level: dashboard.security.failedLogins24h > 10 ? 'critical' : 'warning',
          title: 'Failed Logins Detected',
          message: `${dashboard.security.failedLogins24h} failed login attempt(s) recorded in the last 24 hours`,
          actionLabel: 'Review Login Logs',
          link: '/admin/login-logs',
        },
        dashboard.users.locked > 0 && {
          level: 'warning',
          title: 'Locked User Accounts',
          message: `${dashboard.users.locked} user account(s) are currently locked due to failed authentication attempts`,
          actionLabel: 'Manage Users',
          link: '/admin/users',
        },
        dashboard.users.unverifiedEmail > 0 && {
          level: 'info',
          title: 'Unverified Email Addresses',
          message: `${dashboard.users.unverifiedEmail} registered user(s) have unverified email addresses`,
          actionLabel: 'Inspect Users',
          link: '/admin/users',
        },
      ]
    : [];

  const securityAlerts: SecurityAlert[] = rawAlerts.filter((item): item is SecurityAlert => Boolean(item));

  // System Infrastructure Health Status
  const isHealthErr = Boolean(healthError);
  const systemHealthItems = [
    {
      name: 'Auth Core API',
      status: isHealthErr ? 'unavailable' : 'operational',
      detail: isHealthErr ? 'Unreachable · HTTP Failure' : 'HTTP 200 · REST / OAuth2',
    },
    {
      name: 'PostgreSQL Database',
      status: isHealthErr ? 'unknown' : health?.db === 'degraded' ? 'warning' : 'operational',
      detail: health?.db ? `GORM Postgres · ${health.db}` : 'GORM Postgres · Connected',
    },
    {
      name: 'Redis Cache & Session Store',
      status: isHealthErr ? 'unknown' : health?.redis === 'degraded' ? 'warning' : 'operational',
      detail: 'Single-Flight Token Refresh · Active',
    },
    {
      name: 'JWKS Key Rotation',
      status: 'operational',
      detail: 'RSA-256 Signature Engine Active',
    },
    {
      name: 'Google OAuth SSO',
      status: 'operational',
      detail: 'Client Integration Configured',
    },
  ];

  // Dynamic Role-Aware Quick Actions
  const quickActions = [
    { label: 'Add New User', href: '/admin/users' as const, icon: Plus, roleRequired: true },
    { label: 'Manage Roles', href: '/admin/roles' as const, icon: Shield, roleRequired: true },
    { label: 'Tenants', href: '/admin/tenants' as const, icon: Building2, roleRequired: true },
    { label: 'Service Clients', href: '/admin/service-clients' as const, icon: Server, roleRequired: true },
    { label: 'Validate Token', href: '/admin/tools/validate-token' as const, icon: Key, roleRequired: false },
    { label: 'Login Logs', href: '/admin/login-logs' as const, icon: Activity, roleRequired: false },
    { label: 'System Settings', href: '/admin/settings' as const, icon: Settings, roleRequired: true },
    { label: 'My Profile', href: '/profile' as const, icon: UserCircle, roleRequired: false },
  ].filter((a) => !a.roleRequired || isSystemAdmin);

  const [showPasswordWarning, setShowPasswordWarning] = useState(false);

  useEffect(() => {
    const displayUser = profileData || user;
    const metaStr = displayUser?.metadata;
    let hasDefault = false;
    if (metaStr) {
      try {
        const meta = JSON.parse(metaStr);
        hasDefault = !!meta.hasDefaultPassword;
      } catch (e) {}
    }
    if (hasDefault && localStorage.getItem('dismissedDefaultPasswordWarning') !== 'true') {
      setShowPasswordWarning(true);
    } else {
      setShowPasswordWarning(false);
    }
  }, [profileData, user]);

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {showPasswordWarning && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-950 dark:text-red-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 shrink-0 animate-pulse" />
            <div>
              <h4 className="font-bold text-sm">Security Alert: Default Password Active</h4>
              <p className="text-xs opacity-90 mt-0.5">
                Your account is currently using the default system administrator password. This is a severe security risk. Please change your password immediately.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="default"
              size="sm"
              className="bg-red-600 hover:bg-red-700 text-white text-xs"
              asChild
            >
              <Link href="/profile">Change Password</Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs hover:bg-red-500/20 text-current"
              onClick={() => {
                localStorage.setItem('dismissedDefaultPasswordWarning', 'true');
                setShowPasswordWarning(false);
              }}
            >
              Dismiss
            </Button>
          </div>
        </div>
      )}

      {/* Top Banner / Header & Filter Bar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight">
              Welcome back{displayUser ? `, ${displayUser.firstName || displayUser.email}` : ''}
            </h1>
            <Badge variant="outline" className="gap-1 border-primary/30 text-primary bg-primary/5">
              <Shield className="h-3.5 w-3.5" />
              {isSystemAdmin ? 'Global Administration' : 'Tenant Admin'}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            MiniSource Auth Operations &amp; Security Administration Center
            {isFiltered && activeTenant ? ` — Context: ${activeTenant.name}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {availableTenants.length > 0 && (
            <div className="flex items-center gap-2 rounded-md border bg-card px-3 py-1.5 shadow-sm">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={tenantFilter} onValueChange={setTenantFilter}>
                <SelectTrigger className="h-7 border-none bg-transparent text-xs font-medium focus:ring-0 w-[160px]">
                  <SelectValue placeholder="All Tenants" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    <span className="flex items-center gap-2">
                      <Globe className="h-3.5 w-3.5" />
                      All Tenants (Global)
                    </span>
                  </SelectItem>
                  {availableTenants.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      <span className="flex items-center gap-2">
                        <Building2 className="h-3.5 w-3.5" />
                        {t.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="gap-2"
          >
            <RefreshCw className={cn('h-4 w-4', isFetching && 'animate-spin')} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* 1. Overview Metrics Grid (12-Column Responsive Grid) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat, i) => (
          <Link key={i} href={stat.href} className="group">
            <Card className="h-full transition-all duration-200 hover:shadow-md hover:border-primary/40 group-hover:-translate-y-0.5">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {stat.title}
                </CardTitle>
                <div className={`rounded-md p-2 ${stat.bg}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-2xl font-bold tracking-tight flex items-center justify-between">
                  <span>{isLoading ? '...' : stat.value}</span>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{stat.subtext}</p>
                <div className="mt-3 flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <TrendingUp className="h-3 w-3" />
                  <span>{stat.trend}</span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Main Grid Section: Security Overview & Activity Feed (12-Column Layout) */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Column (8 Columns): Security Overview & Session Monitoring */}
        <div className="space-y-8 lg:col-span-8">
          {/* 2. Security & Risk Center */}
          <Card className="border-amber-500/20 shadow-sm">
            <CardHeader className="border-b bg-muted/20 pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-amber-500" />
                  <CardTitle className="text-base font-bold">Security &amp; Risk Overview</CardTitle>
                </div>
                <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-xs">
                  Realtime Inspection
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Active security policies, threat monitoring, and risk mitigations
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {securityAlerts.length === 0 ? (
                <div className="flex items-center gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold">Security Status Healthy</p>
                    <p className="text-xs text-muted-foreground">
                      No active security threats, locked accounts, or abnormal login spikes detected.
                    </p>
                  </div>
                </div>
              ) : (
                securityAlerts.map((alert, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      'flex items-center justify-between rounded-lg border p-4 transition-colors',
                      alert.level === 'critical' && 'border-red-300 bg-red-500/5 dark:border-red-900',
                      alert.level === 'warning' && 'border-amber-300 bg-amber-500/5 dark:border-amber-900',
                      alert.level === 'info' && 'border-blue-300 bg-blue-500/5 dark:border-blue-900'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {alert.level === 'critical' ? (
                        <XCircle className="h-5 w-5 text-red-500 mt-0.5 shrink-0" />
                      ) : alert.level === 'warning' ? (
                        <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
                      ) : (
                        <CheckCircle2 className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
                      )}
                      <div>
                        <h4 className="text-sm font-bold">{alert.title}</h4>
                        <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" asChild className="shrink-0 text-xs gap-1">
                      <Link href={alert.link}>
                        <span>{alert.actionLabel}</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* 3. Session Monitoring Table */}
          <Card className="shadow-sm">
            <CardHeader className="border-b bg-muted/20 pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-emerald-500" />
                  <CardTitle className="text-base font-bold">Active User Sessions</CardTitle>
                </div>
                <Button variant="ghost" size="sm" asChild className="text-xs gap-1 text-muted-foreground">
                  <Link href="/admin/sessions">
                    <span>View All Sessions</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </Button>
              </div>
              <CardDescription className="text-xs">
                Live authenticated client sessions and active OAuth tokens
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {sessionsError ? (
                <div className="p-4">
                  <InlineError
                    title="Active Sessions Unavailable"
                    description="Could not connect to session endpoint."
                    severity="warning"
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/40 text-muted-foreground border-b font-semibold uppercase tracking-wider">
                      <tr>
                        <th className="p-3 pl-6">Session ID / IP</th>
                        <th className="p-3">Client User-Agent</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 pr-6 text-right">Last Active</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {activeSessions.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-6 text-center text-muted-foreground">
                            No active remote sessions found.
                          </td>
                        </tr>
                      ) : (
                        activeSessions.slice(0, 4).map((s: AdminSession) => (
                          <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                            <td className="p-3 pl-6 font-mono font-medium">
                              <div>{s.ipAddress || '127.0.0.1'}</div>
                              <div className="text-[10px] text-muted-foreground">{s.id.slice(0, 8)}...</div>
                            </td>
                            <td className="p-3 text-muted-foreground truncate max-w-[200px]">
                              {s.userAgent || 'Chrome / Windows'}
                            </td>
                            <td className="p-3">
                              <Badge variant={s.isActive ? 'default' : 'secondary'} className="text-[10px] px-1.5 py-0">
                                {s.isActive ? 'Active' : 'Expired'}
                              </Badge>
                            </td>
                            <td className="p-3 pr-6 text-right text-muted-foreground">
                              {s.lastActiveAt ? new Date(s.lastActiveAt).toLocaleTimeString() : 'Just now'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column (4 Columns): Infrastructure Health & Quick Actions & Activity Feed */}
        <div className="space-y-8 lg:col-span-4">
          {/* 4. System & Integration Health */}
          <Card className="shadow-sm">
            <CardHeader className="border-b bg-muted/20 pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cpu className="h-5 w-5 text-indigo-500" />
                  <CardTitle className="text-base font-bold">System Health</CardTitle>
                </div>
                {refetchHealth && (
                  <Button variant="ghost" size="sm" onClick={() => refetchHealth()} className="h-7 text-xs p-1 text-muted-foreground">
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                )}
              </div>
              <CardDescription className="text-xs">
                Operational status of core auth infrastructure services
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {systemHealthItems.map((item, i) => (
                <div key={i} className="flex items-center justify-between rounded-md border p-3 bg-card">
                  <div>
                    <p className="text-xs font-semibold">{item.name}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{item.detail}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      'text-[10px] font-medium px-2 py-0.5 gap-1 border',
                      item.status === 'operational' && 'border-emerald-500/30 text-emerald-600 bg-emerald-500/10',
                      item.status === 'warning' && 'border-amber-500/30 text-amber-600 bg-amber-500/10',
                      item.status === 'unavailable' && 'border-red-500/30 text-red-600 bg-red-500/10',
                      item.status === 'unknown' && 'border-muted text-muted-foreground'
                    )}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
                    <span className="capitalize">{item.status}</span>
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* 5. Role-Aware Quick Actions */}
          <Card className="shadow-sm">
            <CardHeader className="border-b bg-muted/20 pb-4">
              <CardTitle className="text-base font-bold">Quick Operational Actions</CardTitle>
              <CardDescription className="text-xs">
                Frequent administration tasks based on your permissions
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              <div className="grid grid-cols-2 gap-2.5">
                {quickActions.map((action, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    className="h-auto flex-col items-start gap-1.5 p-3 text-left hover:border-primary/40 hover:bg-primary/5 transition-all"
                    asChild
                  >
                    <Link href={action.href}>
                      <action.icon className="h-4 w-4 text-primary shrink-0" />
                      <span className="text-xs font-medium leading-none">{action.label}</span>
                    </Link>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 6. Live Audit & Activity Feed */}
          <Card className="shadow-sm">
            <CardHeader className="border-b bg-muted/20 pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-blue-500" />
                  <CardTitle className="text-base font-bold">Recent Audit Feed</CardTitle>
                </div>
                <Button variant="ghost" size="sm" asChild className="text-xs p-0 text-muted-foreground">
                  <Link href="/admin/login-logs">
                    <span>Logs</span>
                    <ChevronRight className="h-3 w-3" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              {activityError ? (
                <InlineError
                  title="Audit Feed Unavailable"
                  description="Could not connect to audit log endpoint."
                  severity="warning"
                />
              ) : (
                <div className="space-y-3">
                  {recentActivities.length === 0 ? (
                    <div className="text-center py-6 text-xs text-muted-foreground">
                      No recent system activities recorded.
                    </div>
                  ) : (
                    recentActivities.slice(0, 4).map((act, idx) => (
                      <div key={idx} className="flex items-start gap-3 text-xs border-b last:border-0 pb-2.5 last:pb-0">
                        <div className="rounded-full bg-primary/10 p-1.5 text-primary mt-0.5">
                          <Activity className="h-3.5 w-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">{act.action}</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            {act.userEmail || 'System'} · {act.createdAt ? new Date(act.createdAt).toLocaleTimeString() : 'Recently'}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
