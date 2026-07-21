'use client';

import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAdminDashboard, useCurrentUser } from '@/hooks';
import { useAuthStore } from '@/stores';
import {
  Users,
  Shield,
  Activity,
  Settings,
  Building2,
  UserCircle,
  ChevronRight,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data: profileData } = useCurrentUser();
  const { data: dashboard, isLoading, error } = useAdminDashboard();

  const displayUser = profileData || user;

  const stats = dashboard ? [
    {
      title: 'Total Users',
      value: dashboard.users.total,
      description: `${dashboard.users.active} active · ${dashboard.users.locked} locked`,
      icon: Users,
      href: '/admin/users' as const,
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-100 dark:bg-blue-900/30',
    },
    {
      title: 'Access Control',
      value: `${dashboard.accessControl.roles} / ${dashboard.accessControl.permissions}`,
      description: 'Roles / Permissions',
      icon: Shield,
      href: '/admin/roles' as const,
      color: 'text-purple-600 dark:text-purple-400',
      bg: 'bg-purple-100 dark:bg-purple-900/30',
    },
    {
      title: 'Active Sessions',
      value: dashboard.security.activeSessions,
      description: `${dashboard.security.failedLogins24h} failed logins (24h)`,
      icon: Activity,
      href: '/admin/login-logs' as const,
      color: 'text-green-600 dark:text-green-400',
      bg: 'bg-green-100 dark:bg-green-900/30',
    },
    {
      title: 'Tenants',
      value: dashboard.tenants.total,
      description: `${dashboard.integrations.serviceClients} service clients`,
      icon: Building2,
      href: '/admin/tenants' as const,
      color: 'text-orange-600 dark:text-orange-400',
      bg: 'bg-orange-100 dark:bg-orange-900/30',
    },
  ] : [
    { title: 'Total Users', value: '—', description: 'Loading...', icon: Users, href: '/admin/users' as const, color: '', bg: '' },
    { title: 'Access Control', value: '—', description: 'Loading...', icon: Shield, href: '/admin/roles' as const, color: '', bg: '' },
    { title: 'Active Sessions', value: '—', description: 'Loading...', icon: Activity, href: '/admin/login-logs' as const, color: '', bg: '' },
    { title: 'Tenants', value: '—', description: 'Loading...', icon: Building2, href: '/admin/tenants' as const, color: '', bg: '' },
  ];

  // Security warnings based on real data
  const securityWarnings = dashboard ? [
    dashboard.users.unverifiedEmail > 0 && {
      level: 'warning' as const,
      message: `${dashboard.users.unverifiedEmail} users with unverified email`,
      link: '/admin/users',
    },
    dashboard.users.locked > 0 && {
      level: 'warning' as const,
      message: `${dashboard.users.locked} accounts are currently locked`,
      link: '/admin/users',
    },
    dashboard.security.failedLogins24h > 10 && {
      level: 'error' as const,
      message: `${dashboard.security.failedLogins24h} failed login attempts in the last 24h`,
      link: '/admin/login-logs',
    },
    dashboard.users.newToday > 0 && {
      level: 'info' as const,
      message: `${dashboard.users.newToday} new users joined today`,
      link: '/admin/users',
    },
  ].filter(Boolean) : [];

  const quickActions = [
    { label: 'Manage Users', href: '/admin/users' as const, icon: Users },
    { label: 'Manage Roles', href: '/admin/roles' as const, icon: Shield },
    { label: 'Tenants', href: '/admin/tenants' as const, icon: Building2 },
    { label: 'Settings', href: '/admin/settings' as const, icon: Settings },
  ];

  return (
    <div className="container py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome back{displayUser ? `, ${displayUser.firstName || displayUser.email}` : ''}
            </h1>
            <p className="text-muted-foreground">
              Auth Service Admin Dashboard — system overview and security status
            </p>
          </div>
          {displayUser && (
            <div className="hidden items-center gap-3 sm:flex">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <UserCircle className="h-6 w-6 text-primary" />
              </div>
              <div className="text-sm">
                <p className="font-medium">{displayUser.firstName} {displayUser.lastName}</p>
                <p className="text-muted-foreground">{displayUser.email}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="mb-8 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading dashboard data...
        </div>
      )}

      {/* Error State */}
      {error && (
        <Card className="mb-6 border-destructive/50">
          <CardContent className="flex items-center gap-3 pt-6">
            <XCircle className="h-5 w-5 text-destructive" />
            <p className="text-sm text-destructive">
              Failed to load dashboard data: {(error as any)?.message || 'Unknown error'}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.title} href={stat.href}>
            <Card className="transition-colors hover:bg-accent/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <div className={`rounded-lg p-2 ${stat.bg || 'bg-muted'}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color || 'text-muted-foreground'}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-7">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-4">
          {/* Security Warnings */}
          {!isLoading && securityWarnings.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  Security & Status
                </CardTitle>
                <CardDescription>Actionable insights from real system data</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {securityWarnings.map((warning: any, i: number) => (
                    <div
                      key={i}
                      className={`flex items-center justify-between rounded-lg border p-3 ${
                        warning.level === 'error'
                          ? 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950'
                          : warning.level === 'warning'
                          ? 'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950'
                          : 'border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {warning.level === 'error' ? (
                          <XCircle className="h-5 w-5 text-red-500" />
                        ) : warning.level === 'warning' ? (
                          <AlertTriangle className="h-5 w-5 text-amber-500" />
                        ) : (
                          <CheckCircle2 className="h-5 w-5 text-blue-500" />
                        )}
                        <span className="text-sm">{warning.message}</span>
                      </div>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={warning.link}>View</Link>
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common admin tasks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {quickActions.map((action) => (
                  <Button
                    key={action.href}
                    variant="outline"
                    className="h-auto flex-col gap-2 py-4"
                    asChild
                  >
                    <Link href={action.href}>
                      <action.icon className="h-5 w-5" />
                      <span className="text-xs">{action.label}</span>
                    </Link>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6 lg:col-span-3">
          {/* User Info Card */}
          {displayUser && (
            <Card>
              <CardHeader>
                <CardTitle>Account Details</CardTitle>
                <CardDescription>Your authentication and profile information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Email</span>
                    <span className="text-sm font-medium">{displayUser.email}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Username</span>
                    <span className="text-sm font-medium">{displayUser.username || '—'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Email Verified</span>
                    <Badge variant={displayUser.emailVerified ? 'default' : 'secondary'}>
                      {displayUser.emailVerified ? 'Verified' : 'Unverified'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Roles</span>
                    <div className="flex gap-1">
                      {displayUser.roles.map((role) => (
                        <Badge key={role} variant="outline" className="capitalize">
                          {String(role).replace('_', ' ')}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
                <Button variant="link" className="mt-4 p-0" asChild>
                  <Link href="/profile" className="gap-1">
                    View full profile <ChevronRight className="h-3 w-3" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}

          {/* System Status Card */}
          <Card>
            <CardHeader>
              <CardTitle>System Status</CardTitle>
              <CardDescription>Configuration summary</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">New Users (Today)</span>
                  <Badge variant="outline">{dashboard?.users.newToday ?? '—'}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">New Users (7 Days)</span>
                  <Badge variant="outline">{dashboard?.users.newLast7Days ?? '—'}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Unverified Email</span>
                  <Badge variant={dashboard?.users.unverifiedEmail ? 'secondary' : 'default'}>
                    {dashboard?.users.unverifiedEmail ?? '—'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Service Clients</span>
                  <span className="text-sm font-medium">{dashboard?.integrations.serviceClients ?? '—'}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
