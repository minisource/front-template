'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  Building2,
  Plus,
  Loader2,
  Edit,
  Trash2,
  Power,
  PowerOff,
  Users,
  UserPlus,
  UserMinus,
} from 'lucide-react';
import {
  useAdminTenants,
  useCreateTenant,
  useUpdateTenant,
  useDeleteTenant,
  useToggleTenantStatus,
  useTenantMembers,
  useRemoveTenantMember,
} from '@/hooks';
import { format } from 'date-fns';
import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const tenantSchema = z.object({
  name: z.string().min(1, 'Tenant name is required'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  displayName: z.string().optional(),
  description: z.string().optional(),
  domain: z.string().optional(),
  contactEmail: z.string().email().optional().or(z.literal('')),
});

type TenantFormData = z.infer<typeof tenantSchema>;

export default function AdminTenantsPage() {
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<string | null>(null);
  const [membersTenantId, setMembersTenantId] = useState<string | null>(null);

  const { data, isLoading, error } = useAdminTenants(page);
  const { mutate: createTenant, isPending: isCreating } = useCreateTenant();
  const { mutate: updateTenant, isPending: isUpdating } = useUpdateTenant();
  const { mutate: deleteTenant } = useDeleteTenant();
  const { mutate: toggleStatus } = useToggleTenantStatus();
  const { data: members, refetch: refetchMembers } = useTenantMembers(membersTenantId || '');
  const { mutate: removeMember } = useRemoveTenantMember();

  const createForm = useForm<TenantFormData>({ resolver: zodResolver(tenantSchema) });
  const editForm = useForm<TenantFormData>({ resolver: zodResolver(tenantSchema) });

  const tenants = data?.data ?? [];
  const meta = data?.meta;
  const totalPages = meta?.totalPages ?? 1;

  const editingTenantData = editingTenant
    ? tenants.find((t) => t.id === editingTenant)
    : null;

  const selectedTenant = membersTenantId
    ? tenants.find((t) => t.id === membersTenantId)
    : null;

  const membersList = Array.isArray(members) ? members : [];

  const onCreateSubmit = (formData: TenantFormData) => {
    createTenant(formData, {
      onSuccess: () => {
        setIsCreateOpen(false);
        createForm.reset();
      },
    });
  };

  const onEditSubmit = (formData: TenantFormData) => {
    if (!editingTenant) return;
    updateTenant(
      { id: editingTenant, data: formData },
      {
        onSuccess: () => {
          setEditingTenant(null);
          editForm.reset();
        },
      }
    );
  };

  const openEdit = (t: NonNullable<typeof tenants>[0]) => {
    setEditingTenant(t.id);
    editForm.setValue('name', t.name);
    editForm.setValue('slug', t.slug);
    editForm.setValue('displayName', t.displayName || '');
    editForm.setValue('description', t.description || '');
    editForm.setValue('domain', t.domain || '');
    editForm.setValue('contactEmail', t.contactEmail || '');
  };

  const getNextStatus = (currentStatus: string): 'active' | 'inactive' | 'suspended' => {
    switch (currentStatus) {
      case 'active': return 'inactive';
      case 'inactive': return 'active';
      case 'suspended': return 'active';
      default: return 'active';
    }
  };

  return (
    <div className="container py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tenant Management</h1>
          <p className="text-muted-foreground">
            Manage tenants and organizations in the system
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Tenant
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create New Tenant</DialogTitle>
              <DialogDescription>
                Register a new tenant/organization
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={createForm.handleSubmit(onCreateSubmit)}>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Tenant Name *</Label>
                  <Input id="name" {...createForm.register('name')} placeholder="Acme Corp" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug">Slug *</Label>
                  <Input id="slug" {...createForm.register('slug')} placeholder="acme-corp" />
                  <p className="text-xs text-muted-foreground">Used in URLs, e.g. acme-corp.myapp.com</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="displayName">Display Name</Label>
                  <Input id="displayName" {...createForm.register('displayName')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" {...createForm.register('description')} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="domain">Domain</Label>
                  <Input id="domain" {...createForm.register('domain')} placeholder="acme.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">Contact Email</Label>
                  <Input id="contactEmail" type="email" {...createForm.register('contactEmail')} />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isCreating}>
                  {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Tenant
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tenants Table */}
      <Card>
        <CardHeader>
          <CardTitle>Tenants</CardTitle>
          <CardDescription>{meta?.total ?? 0} total tenants</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Domain</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-[160px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center text-destructive">
                    <p>Error loading tenants: {(error as any)?.message || 'Unknown error'}</p>
                  </TableCell>
                </TableRow>
              ) : tenants.length > 0 ? (
                tenants.map((tenant) => (
                  <TableRow key={tenant.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        {tenant.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="rounded bg-muted px-2 py-0.5 text-xs">{tenant.slug}</code>
                    </TableCell>
                    <TableCell>
                      <Badge variant={tenant.status === 'active' ? 'default' : tenant.status === 'trial' ? 'secondary' : 'destructive'}>
                        {tenant.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm capitalize">{tenant.plan}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{tenant.domain || '—'}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {format(new Date(tenant.createdAt), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {/* Status Toggle */}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            toggleStatus({
                              id: tenant.id,
                              status: getNextStatus(tenant.status),
                            })
                          }
                          title={tenant.status === 'active' ? 'Deactivate' : 'Activate'}
                        >
                          {tenant.status === 'active' ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
                        </Button>
                        {/* Members */}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setMembersTenantId(tenant.id)}
                          title="Manage Members"
                        >
                          <Users className="h-4 w-4" />
                        </Button>
                        {/* Edit */}
                        <Button variant="ghost" size="icon" onClick={() => openEdit(tenant)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        {/* Delete */}
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Tenant</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete &quot;{tenant.name}&quot;? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteTenant(tenant.id)}
                                className="bg-destructive text-destructive-foreground"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center">
                    <Building2 className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">No tenants found</p>
                    <Button variant="link" onClick={() => setIsCreateOpen(true)}>
                      Create your first tenant
                    </Button>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {meta && totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {meta.page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editingTenant} onOpenChange={(o) => !o && setEditingTenant(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Tenant</DialogTitle>
            <DialogDescription>Update tenant details</DialogDescription>
          </DialogHeader>
          {editingTenantData && (
            <form onSubmit={editForm.handleSubmit(onEditSubmit)}>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label>Tenant Name</Label>
                  <Input {...editForm.register('name')} />
                </div>
                <div className="space-y-2">
                  <Label>Display Name</Label>
                  <Input {...editForm.register('displayName')} />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea {...editForm.register('description')} />
                </div>
                <div className="space-y-2">
                  <Label>Domain</Label>
                  <Input {...editForm.register('domain')} />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isUpdating}>
                  {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Update Tenant
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Members Dialog */}
      <Dialog open={!!membersTenantId} onOpenChange={(o) => !o && setMembersTenantId(null)}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Tenant Members</DialogTitle>
            <DialogDescription>
              {selectedTenant ? (
                <>Manage members for <strong>{selectedTenant.name}</strong></>
              ) : (
                'Loading...'
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {membersList.length > 0 ? (
              <div className="space-y-3">
                {membersList.map((member: any) => (
                  <div
                    key={member.userId}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                        <Users className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {member.user?.firstName} {member.user?.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">{member.user?.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {member.isOwner && (
                        <Badge variant="secondary" className="text-xs">Owner</Badge>
                      )}
                      {member.role && (
                        <Badge variant="outline" className="text-xs">{member.role.name}</Badge>
                      )}
                      {!member.isOwner && (                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="text-destructive h-8 w-8">
                                <UserMinus className="h-3.5 w-3.5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Remove Member</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Remove {member.user?.firstName} {member.user?.lastName} from this tenant?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => {
                                    removeMember({ tenantId: membersTenantId!, userId: member.userId });
                                    refetchMembers();
                                  }}
                                  className="bg-destructive text-destructive-foreground"
                                >
                                  Remove
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <UserPlus className="mx-auto mb-2 h-8 w-8 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">No members found for this tenant</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" className="gap-2">
              <UserPlus className="h-4 w-4" />
              Invite Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
