'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  useAdminOAuthProviders,
  useCreateOAuthProvider,
  useUpdateOAuthProvider,
  useDeleteOAuthProvider,
  useToggleOAuthProvider,
} from '@/hooks';
import {
  Loader2,
  Plus,
  Search,
  Key,
  Trash2,
  Edit,
  CheckCircle2,
  Activity,
  Globe,
  RefreshCw,
} from 'lucide-react';
import { format } from 'date-fns';

const providerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.string().min(1, 'Type is required'),
  clientId: z.string().min(1, 'Client ID is required'),
  clientSecret: z.string().min(1, 'Client Secret is required'),
  redirectUrl: z.string().optional(),
  scopes: z.string().optional(),
  authUrl: z.string().optional(),
  tokenUrl: z.string().optional(),
  userInfoUrl: z.string().optional(),
});

type ProviderFormData = z.infer<typeof providerSchema>;

const PROVIDER_TYPES = [
  { value: 'google', label: 'Google' },
  { value: 'github', label: 'GitHub' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'apple', label: 'Apple' },
  { value: 'custom', label: 'Custom' },
];

const DEFAULT_SCOPES: Record<string, string> = {
  google: 'openid email profile',
  github: 'read:user user:email',
  facebook: 'email public_profile',
  apple: 'name email',
};

export default function AdminOAuthProvidersPage() {
  const [page] = useState(1);
  const [search, setSearch] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<any>(null);

  const { data, isLoading, refetch, isFetching } = useAdminOAuthProviders({ page, pageSize: 20 });
  const { mutate: createProvider, isPending: isCreating } = useCreateOAuthProvider();
  const { mutate: updateProvider, isPending: isUpdating } = useUpdateOAuthProvider();
  const { mutate: deleteProvider } = useDeleteOAuthProvider();
  const { mutate: toggleProvider } = useToggleOAuthProvider();

  const createForm = useForm<ProviderFormData>({
    resolver: zodResolver(providerSchema),
  });

  const editForm = useForm<ProviderFormData>({
    resolver: zodResolver(providerSchema),
  });

  const providers = data?.data ?? [];
  const meta = data?.meta;

  const filteredProviders = search
    ? providers.filter(
        (p: any) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.type.toLowerCase().includes(search.toLowerCase())
      )
    : providers;

  const onCreateSubmit = (formData: ProviderFormData) => {
    createProvider(formData, {
      onSuccess: () => {
        setIsCreateOpen(false);
        createForm.reset();
      },
    });
  };

  const onEditSubmit = (formData: ProviderFormData) => {
    if (!editingProvider) return;
    updateProvider(
      { id: editingProvider.id, data: formData },
      {
        onSuccess: () => {
          setEditingProvider(null);
          editForm.reset();
        },
      }
    );
  };

  const getTypeLabel = (type: string) => {
    return PROVIDER_TYPES.find((t) => t.value === type)?.label || type;
  };

  return (
    <div className="container py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">OAuth Providers</h1>
          <p className="text-muted-foreground">
            Manage OAuth provider configurations for social login
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Provider
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[550px]">
              <DialogHeader>
                <DialogTitle>Add OAuth Provider</DialogTitle>
                <DialogDescription>Configure a new OAuth provider for social login</DialogDescription>
              </DialogHeader>
              <form onSubmit={createForm.handleSubmit(onCreateSubmit)}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="create-name">Name *</Label>
                      <Input id="create-name" placeholder="My Google OAuth" {...createForm.register('name')} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="create-type">Type *</Label>
                      <Select
                        onValueChange={(v) => {
                          createForm.setValue('type', v);
                          if (DEFAULT_SCOPES[v]) {
                            createForm.setValue('scopes', DEFAULT_SCOPES[v]);
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          {PROVIDER_TYPES.map((t) => (
                            <SelectItem key={t.value} value={t.value}>
                              {t.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="create-clientId">Client ID *</Label>
                    <Input id="create-clientId" {...createForm.register('clientId')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="create-clientSecret">Client Secret *</Label>
                    <Input id="create-clientSecret" type="password" {...createForm.register('clientSecret')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="create-redirectUrl">Redirect URL</Label>
                    <Input id="create-redirectUrl" placeholder="http://localhost:3000/auth/callback" {...createForm.register('redirectUrl')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="create-scopes">Scopes</Label>
                    <Input id="create-scopes" placeholder="openid email profile" {...createForm.register('scopes')} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="create-authUrl">Auth URL</Label>
                      <Input id="create-authUrl" {...createForm.register('authUrl')} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="create-tokenUrl">Token URL</Label>
                      <Input id="create-tokenUrl" {...createForm.register('tokenUrl')} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="create-userInfoUrl">UserInfo URL</Label>
                    <Input id="create-userInfoUrl" {...createForm.register('userInfoUrl')} />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isCreating}>
                    {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Provider
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Providers</p>
                <p className="text-2xl font-bold">{meta?.total ?? 0}</p>
              </div>
              <Key className="h-8 w-8 text-muted-foreground/40" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600">
                  {providers.filter((p: any) => p.isEnabled).length}
                </p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600/40" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Logins</p>
                <p className="text-2xl font-bold">
                  {providers.reduce((sum: number, p: any) => sum + (p.totalLogins || 0), 0)}
                </p>
              </div>
              <Activity className="h-8 w-8 text-muted-foreground/40" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search providers..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Providers Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Provider</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Logins</TableHead>
                <TableHead>Success Rate</TableHead>
                <TableHead>Last Used</TableHead>
                <TableHead className="w-[150px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                  </TableCell>
                </TableRow>
              ) : filteredProviders.length > 0 ? (
                filteredProviders.map((provider: any) => {
                  const successRate =
                    provider.totalLogins > 0
                      ? Math.round((provider.successfulLogins / provider.totalLogins) * 100)
                      : 0;
                  return (
                    <TableRow key={provider.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm font-medium">{provider.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {provider.clientId?.substring(0, 20)}...
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{getTypeLabel(provider.type)}</Badge>
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={provider.isEnabled}
                          onCheckedChange={() => toggleProvider(provider.id)}
                        />
                      </TableCell>
                      <TableCell className="text-sm">{provider.totalLogins || 0}</TableCell>
                      <TableCell>
                        <span
                          className={
                            successRate >= 90
                              ? 'text-green-600'
                              : successRate >= 50
                              ? 'text-orange-600'
                              : 'text-red-600'
                          }
                        >
                          {provider.totalLogins > 0 ? `${successRate}%` : '\u2014'}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {provider.lastUsedAt
                          ? format(new Date(provider.lastUsedAt), 'MMM d, HH:mm')
                          : 'Never'}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditingProvider(provider);
                              editForm.reset({
                                name: provider.name,
                                type: provider.type,
                                clientId: provider.clientId,
                                clientSecret: '',
                                redirectUrl: provider.redirectUrl || '',
                                scopes: provider.scopes || '',
                                authUrl: provider.authUrl || '',
                                tokenUrl: provider.tokenUrl || '',
                                userInfoUrl: provider.userInfoUrl || '',
                              });
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-destructive">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Provider</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete <strong>{provider.name}</strong>? This
                                  will break social login for users using this provider.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive text-destructive-foreground"
                                  onClick={() => deleteProvider(provider.id)}
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="py-16 text-center">
                    <Key className="mx-auto mb-3 h-12 w-12 text-muted-foreground/40" />
                    <h3 className="mb-1 text-lg font-semibold">No OAuth Providers</h3>
                    <p className="text-sm text-muted-foreground">
                      {search
                        ? 'No providers match your search.'
                        : 'Add your first OAuth provider to enable social login.'}
                    </p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editingProvider} onOpenChange={(open) => !open && setEditingProvider(null)}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>Edit OAuth Provider</DialogTitle>
            <DialogDescription>Update the OAuth provider configuration</DialogDescription>
          </DialogHeader>
          <form onSubmit={editForm.handleSubmit(onEditSubmit)}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Name</Label>
                <Input id="edit-name" {...editForm.register('name')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-clientId">Client ID</Label>
                <Input id="edit-clientId" {...editForm.register('clientId')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-clientSecret">Client Secret (leave empty to keep current)</Label>
                <Input id="edit-clientSecret" type="password" {...editForm.register('clientSecret')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-redirectUrl">Redirect URL</Label>
                <Input id="edit-redirectUrl" {...editForm.register('redirectUrl')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-scopes">Scopes</Label>
                <Input id="edit-scopes" {...editForm.register('scopes')} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-authUrl">Auth URL</Label>
                  <Input id="edit-authUrl" {...editForm.register('authUrl')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-tokenUrl">Token URL</Label>
                  <Input id="edit-tokenUrl" {...editForm.register('tokenUrl')} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-userInfoUrl">UserInfo URL</Label>
                <Input id="edit-userInfoUrl" {...editForm.register('userInfoUrl')} />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isUpdating}>
                {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
