import { useQuery } from '@tanstack/react-query';
import { api } from '@/api';
import { useTenantStore, type TenantInfo } from '@/stores/tenant.store';
import { useAuthStore } from '@/stores/auth.store';
import { useEffect } from 'react';

/**
 * Fetches tenants that the current user belongs to.
 * Automatically sets the first tenant as active if none is selected.
 */
export function useMyTenants() {
  const { isAuthenticated } = useAuthStore();
  const { activeTenant, availableTenants, setActiveTenant, setAvailableTenants } =
    useTenantStore();

  const query = useQuery<TenantInfo[]>({
    queryKey: ['my-tenants'],
    queryFn: () => api.get<TenantInfo[]>('/users/me/tenants'),
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    retry: false,
  });

  // Sync available tenants to store
  useEffect(() => {
    if (query.data && query.data.length > 0) {
      setAvailableTenants(query.data);

      // Auto-select first tenant if none active
      if (!activeTenant) {
        const defaultTenant =
          query.data.find((t) => t.isDefault) || query.data[0];
        if (defaultTenant) {
          setActiveTenant(defaultTenant);
        }
      }
    }
  }, [query.data, activeTenant, setActiveTenant, setAvailableTenants]);

  // Refresh active tenant from available list (in case it was updated)
  useEffect(() => {
    if (activeTenant && availableTenants.length > 0) {
      const updated = availableTenants.find((t) => t.id === activeTenant.id);
      if (updated && JSON.stringify(updated) !== JSON.stringify(activeTenant)) {
        setActiveTenant(updated);
      }
    }
  }, [availableTenants, activeTenant, setActiveTenant]);

  const switchTenant = (tenant: TenantInfo) => {
    setActiveTenant(tenant);
    // Reload page to reset all tenant-specific data
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  return {
    tenants: availableTenants,
    activeTenant,
    switchTenant,
    isLoading: query.isLoading,
    error: query.error,
  };
}
