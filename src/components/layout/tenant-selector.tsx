'use client';

import React from 'react';
import { ChevronsUpDown, Plus, Star, Building2, Loader2, Shield } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Button,
  Badge,
  cn,
} from '@minisource/ui';
import { useMyTenants } from '@/hooks/use-my-tenants';
import type { TenantInfo } from '@/stores/tenant.store';

interface TenantSelectorProps {
  /** Whether the sidebar is collapsed (icon-only mode) */
  collapsed?: boolean;
  /** Create tenant click handler (shown for admins) */
  onCreateTenant?: () => void;
  /** Custom class name */
  className?: string;
}

/**
 * Tenant/Organization selector dropdown.
 * Inspired by Dokploy's organization switcher in the sidebar header.
 *
 * Shows the active tenant with logo, allows switching between tenants,
 * marking default, and creating new tenants.
 */
import { useAuthStore } from '@/stores';

export function TenantSelector({
  collapsed,
  onCreateTenant,
  className,
}: TenantSelectorProps) {
  const { tenants, activeTenant, switchTenant, isLoading } = useMyTenants();
  const { isAdmin } = useAuthStore();
  const isSystemAdmin = isAdmin();

  if (isLoading) {
    return (
      <div className={cn('flex items-center justify-center py-2', className)}>
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!tenants.length) {
    return (
      <div className={cn('flex items-center gap-2 px-2 py-1.5 rounded border bg-muted/40 text-xs font-medium text-muted-foreground', className)}>
        <Shield className="h-4 w-4 shrink-0 text-primary" />
        {!collapsed && <span>{isSystemAdmin ? 'Global Administration' : 'All Tenants'}</span>}
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={cn(
            'w-full justify-start gap-2 data-[state=open]:bg-accent data-[state=open]:text-accent-foreground',
            collapsed ? 'h-10 w-10 p-2 mx-auto justify-center' : 'h-auto px-2 py-1.5',
            className,
          )}
        >
          <div
            className={cn(
              'flex items-center justify-center rounded-sm border shrink-0',
              'size-6',
            )}
          >
            <Building2 className="size-4 text-muted-foreground" />
          </div>
          {!collapsed && (
            <>
              <div className="flex flex-col items-start min-w-0 flex-1">
                <span className="text-sm font-medium leading-none truncate">
                  {activeTenant?.name ?? 'Select Tenant'}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 shrink-0 text-muted-foreground" />
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-64 rounded-lg max-h-[min(70vh,28rem)] flex flex-col"
        align="start"
        side={collapsed ? 'right' : 'bottom'}
        sideOffset={4}
      >
        <DropdownMenuLabel className="text-xs text-muted-foreground shrink-0">
          Organizations
        </DropdownMenuLabel>
        <div className="overflow-y-auto overflow-x-hidden min-h-0 -mx-1 px-1">
          {tenants.map((tenant) => (
            <TenantItem
              key={tenant.id}
              tenant={tenant}
              isActive={activeTenant?.id === tenant.id}
              onSelect={() => switchTenant(tenant)}
            />
          ))}
        </div>
        {onCreateTenant && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onCreateTenant}
              className="cursor-pointer gap-2"
            >
              <Plus className="size-4" />
              Create Organization
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* -------------------------------------------------------------------------- */
/* TenantItem                                                                 */
/* -------------------------------------------------------------------------- */

function TenantItem({
  tenant,
  isActive,
  onSelect,
}: {
  tenant: TenantInfo;
  isActive: boolean;
  onSelect: () => void;
}) {
  return (
    <div className="flex flex-row items-center justify-between gap-1">
      <DropdownMenuItem
        onClick={onSelect}
        className={cn(
          'flex min-w-0 flex-1 gap-2 p-2 cursor-pointer',
          isActive && 'bg-accent',
        )}
      >
        <div className="flex size-6 shrink-0 items-center justify-center rounded-sm border">
          <Building2 className="size-4 text-muted-foreground" />
        </div>
        <span className="truncate">{tenant.name}</span>
        {tenant.plan === 'enterprise' && (
          <Badge variant="blue" className="ml-auto shrink-0 text-[10px] px-1 py-0">
            Enterprise
          </Badge>
        )}
      </DropdownMenuItem>
      {tenant.isDefault && (
        <div className="flex shrink-0 items-center pr-1">
          <Star
            fill="#eab308"
            stroke="#eab308"
            className="size-3.5"
          />
        </div>
      )}
    </div>
  );
}
