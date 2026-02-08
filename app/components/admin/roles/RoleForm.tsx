/* eslint-disable */
'use client';
import { JSX, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Input, Tag, Spin, Empty } from 'antd';
import { useFormik, FormikProvider, Form } from 'formik';
import debounce from 'lodash/debounce';
import { toasts } from '@/hooks/useToast';
import { handleApiError } from '@/lib/http/handleApiError';
import TextInput from '@/components/common/form/TextInput';
import { useRouter, usePathname } from 'next/navigation';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import {
  buildRoleSchema,
  RoleFormValues,
  normalizeRoleToFormValues,
  buildRolePayload,
} from '@/validations/roles.validator';
import Link from 'next/link';
import {
  Search,
  Plus,
  X,
  CheckCircle2,
  Shield,
  Route,
  Type,
  KeyRound,
  Eye,
  Pencil,
  Trash2,
  Layers,
} from 'lucide-react';
import { isCanceledError } from '@/lib/error-handler';

type Mode = 'create' | 'update';

type Role = {
  id: number;
  name: string;
  displayName: string;
  priority?: number | null;
  permissions?: { id: number }[];
  permissionIds?: number[];
};

type Permission = {
  id: number;
  permissionKey: string;
  deletedAt: string | null;
  action: string;
  subject: string;
  type: string;
  scope: string | null;
};

interface RoleFormProps {
  mode: Mode;
  role?: Role | null;
}

const LAST_CREATED_PERMISSION_KEY = 'lastCreatedPermissionKey';

const badgeFromKey = (key: string) => {
  const tags: JSX.Element[] = [];
  if (key?.includes('read'))
    tags.push(
      <Tag color="blue" key="read">
        READ
      </Tag>,
    );
  if (key?.includes('write'))
    tags.push(
      <Tag color="green" key="write">
        WRITE
      </Tag>,
    );
  if (key?.includes('delete'))
    tags.push(
      <Tag color="red" key="delete">
        DELETE
      </Tag>,
    );
  if (key?.includes('own')) tags.push(<Tag key="own">OWN</Tag>);
  if (key?.includes('all'))
    tags.push(
      <Tag color="purple" key="all">
        ALL
      </Tag>,
    );
  return tags;
};

const iconForType = (type?: string) => {
  const t = (type || '').toLowerCase();
  if (t === 'route') return <Route className="h-4 w-4" />;
  if (t === 'field') return <Type className="h-4 w-4" />;
  return <Shield className="h-4 w-4" />;
};

const iconForAction = (action?: string) => {
  const a = (action || '').toLowerCase();
  if (a.includes('read') || a === 'view') return <Eye className="h-4 w-4" />;
  if (a.includes('write') || a.includes('update') || a.includes('edit'))
    return <Pencil className="h-4 w-4" />;
  if (a.includes('delete') || a.includes('remove')) return <Trash2 className="h-4 w-4" />;
  return <KeyRound className="h-4 w-4" />;
};

const splitKey = (permissionKey: string) => {
  const parts = (permissionKey || '').split(':');
  return {
    subject: parts[0] || '',
    action: parts[1] || '',
    scope: parts[2] || '',
  };
};

const RoleForm = ({ mode, role }: RoleFormProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [isEditMode, setIsEditMode] = useState(mode === 'create');

  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showAddButton, setShowAddButton] = useState(false);

  const validationSchema = useMemo(() => buildRoleSchema(), []);
  const normalizedValues: RoleFormValues = useMemo(() => normalizeRoleToFormValues(role), [role]);

  const searchAbortRef = useRef<AbortController | null>(null);
  const refreshAbortRef = useRef<AbortController | null>(null);
  const skipSearchEffectRef = useRef(false);

  const fetchPermissions = useCallback(
    async (q = '', modeFetch: 'search' | 'refresh' = 'search') => {
      const params = { q: q.trim() || undefined, sortDir: 'DESC', sortBy: 'id' };

      if (modeFetch === 'search') {
        searchAbortRef.current?.abort();
        const controller = new AbortController();
        searchAbortRef.current = controller;

        setLoading(true);
        try {
          const res = await axiosClient.get(API_ENDPOINTS.PERMISSIONS, {
            params,
            signal: controller.signal,
          });
          const list = res?.data?.data || [];
          setPermissions(list);
          setShowAddButton(q.trim().length > 0 && list.length === 0);
        } catch (e: any) {
          if (!isCanceledError(e)) handleApiError(e, toasts, { router });
        } finally {
          setLoading(false);
        }
        return;
      }

      refreshAbortRef.current?.abort();
      const controller = new AbortController();
      refreshAbortRef.current = controller;

      setLoading(true);
      try {
        const res = await axiosClient.get(API_ENDPOINTS.PERMISSIONS, {
          params,
          signal: controller.signal,
        });
        const list = res?.data?.data || [];
        setPermissions(list);
        setShowAddButton(q.trim().length > 0 && list.length === 0);
      } catch (e: any) {
        if (!isCanceledError(e)) handleApiError(e, toasts, { router });
      } finally {
        setLoading(false);
      }
    },
    [router],
  );

  const debouncedFetchPermissions = useMemo(
    () =>
      debounce((q: string) => {
        fetchPermissions(q, 'search');
      }, 350),
    [fetchPermissions],
  );

  useEffect(() => {
    if (skipSearchEffectRef.current) {
      skipSearchEffectRef.current = false;
      return;
    }

    debouncedFetchPermissions(search);

    return () => {
      debouncedFetchPermissions.cancel();
      searchAbortRef.current?.abort();
    };
  }, [search, debouncedFetchPermissions]);

  const formik = useFormik<RoleFormValues>({
    initialValues: normalizedValues,
    validationSchema,
    onSubmit: async (values, helpers) => {
      helpers.setSubmitting(true);
      try {
        const casted = validationSchema.cast(values, { stripUnknown: true }) as RoleFormValues;
        const payload = buildRolePayload(casted);

        if (mode === 'create') {
          await axiosClient.post(API_ENDPOINTS.ROLES, payload);
          toasts.success('Role created successfully');
          router.push('/admin/roles');
        } else {
          const id = role?.id ?? (role as any)?.roleId;
          if (!id) {
            toasts.error('Missing role id for update');
          } else {
            await axiosClient.patch(`${API_ENDPOINTS.ROLES}/${id}`, payload);
            toasts.success('Role updated successfully');
            setIsEditMode(false);
            router.refresh();
          }
        }
      } catch (e: any) {
        if (!isCanceledError(e)) handleApiError(e, toasts, { router });
      } finally {
        helpers.setSubmitting(false);
      }
    },
    enableReinitialize: true,
  });

  useEffect(() => {
    fetchPermissions('', 'refresh');
  }, [fetchPermissions]);

  const permissionByKey = useMemo(() => {
    const map = new Map<string, Permission>();
    permissions.forEach(p => map.set(p.permissionKey, p));
    return map;
  }, [permissions]);

  const permissionById = useMemo(() => {
    const map = new Map<number, Permission>();
    permissions.forEach(p => map.set(p.id, p));
    return map;
  }, [permissions]);

  const selectedIdSet = useMemo(
    () => new Set<number>(formik.values.permissionIds || []),
    [formik.values.permissionIds],
  );

  const togglePermission = useCallback(
    (id: number) => {
      const next = new Set(selectedIdSet);
      next.has(id) ? next.delete(id) : next.add(id);
      formik.setFieldValue('permissionIds', Array.from(next));
    },
    [formik, selectedIdSet],
  );

  const removeSelected = useCallback(
    (id: number) => {
      const next = new Set(selectedIdSet);
      next.delete(id);
      formik.setFieldValue('permissionIds', Array.from(next));
    },
    [formik, selectedIdSet],
  );

  const applyLastCreatedPermission = useCallback(async () => {
    const createdKey = sessionStorage.getItem(LAST_CREATED_PERMISSION_KEY);
    if (!createdKey) return;

    sessionStorage.removeItem(LAST_CREATED_PERMISSION_KEY);

    debouncedFetchPermissions.cancel();
    searchAbortRef.current?.abort();

    skipSearchEffectRef.current = true;
    setSearch('');
    setShowAddButton(false);

    await fetchPermissions('', 'refresh');

    const created = permissionByKey.get(createdKey);
    if (!created?.id) return;

    const next = new Set(selectedIdSet);
    if (!next.has(created.id)) {
      next.add(created.id);
      formik.setFieldValue('permissionIds', Array.from(next));
    }
  }, [debouncedFetchPermissions, fetchPermissions, permissionByKey, selectedIdSet, formik]);

  useEffect(() => {
    applyLastCreatedPermission();
  }, [applyLastCreatedPermission]);

  useEffect(() => {
    if (pathname?.includes('/admin/roles/form')) applyLastCreatedPermission();
  }, [pathname, applyLastCreatedPermission]);

  const clearSearchAndRefresh = useCallback(async () => {
    debouncedFetchPermissions.cancel();
    searchAbortRef.current?.abort();
    skipSearchEffectRef.current = true;
    setSearch('');
    setShowAddButton(false);
    await fetchPermissions('', 'refresh');
  }, [debouncedFetchPermissions, fetchPermissions]);

  const selectedIdsSorted = useMemo(() => {
    const arr = Array.from(selectedIdSet);
    arr.sort((a, b) => a - b);
    return arr;
  }, [selectedIdSet]);

  const isDisabled = mode === 'update' && !isEditMode;

  return (
    <div className="app-form-surface min-h-full">
      <FormikProvider value={formik}>
        <Form>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-app-default p-4">
              <div className="flex items-center gap-2 mb-3">
                <Layers className="h-4 w-4 text-app-muted" />
                <div className="text-sm font-semibold text-[var(--color-app-text-primary)]">
                  Role Details
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <TextInput
                    name="name"
                    label="Role Name:"
                    required
                    disabled={isDisabled}
                    placeholder="e.g. warehouse-admin"
                    maxLength={50}
                    pattern="^[a-z0-9-]*$"
                    transform={(v: string) => v.toLowerCase().replace(/[^a-z0-9-]/g, '')}
                  />
                  <p className="text-xs text-app-muted leading-relaxed">
                    Unique identifier used internally (lowercase, numbers, hyphen). Example:{' '}
                    <span className="font-medium text-app-muted">warehouse-admin</span>
                  </p>
                </div>

                <div className="space-y-1">
                  <TextInput
                    name="displayName"
                    label="Display Name:"
                    required
                    disabled={isDisabled}
                    placeholder="e.g. Warehouse Admin"
                    maxLength={255}
                  />
                  <p className="text-xs text-app-muted leading-relaxed">
                    UI label only (what users see in the app).
                  </p>
                </div>

                <div className="md:col-span-2 space-y-1">
                  <TextInput
                    name="priority"
                    label="Priority (Optional):"
                    required={false}
                    disabled={isDisabled}
                    type="number"
                    numberMode="integer"
                    min={0}
                    max={999999}
                    placeholder="e.g. 10"
                    maxLength={6}
                  />
                  <p className="text-xs text-app-muted leading-relaxed">
                    Higher number = higher priority (e.g. 1, 2, 3… or 10, 20, 30…).
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-app-default p-4">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-app-muted" />
                  <div className="text-sm font-semibold text-[var(--color-app-text-primary)]">
                    Selected Permissions
                  </div>
                  <span className="text-xs text-app-muted">({selectedIdsSorted.length})</span>
                </div>

                <Link href="/admin/permissions/form" scroll={false}>
                  <Button
                    type="default"
                    className="!rounded-lg !shadow-none"
                    icon={<Plus className="h-4 w-4" />}
                    disabled={isDisabled}
                  >
                    Add
                  </Button>
                </Link>
              </div>

              {selectedIdsSorted.length === 0 ? (
                <div className="rounded-xl bg-app-elevated border border-app-default p-4 text-sm text-app-muted">
                  No permissions selected yet.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedIdsSorted.map(id => {
                    const meta = permissionById.get(id);
                    const key = meta?.permissionKey || String(id);
                    const info = splitKey(meta?.permissionKey || '');
                    return (
                      <div
                        key={id}
                        className="group flex items-center gap-2 rounded-full border border-app-default bg-app-surface px-3 py-1.5 shadow-theme-xs hover:border-app-strong"
                        title={key}
                      >
                        <span className="text-xs text-app-muted flex items-center gap-1">
                          <span className="inline-flex items-center gap-1 text-app-muted">
                            {iconForType(meta?.type)}
                          </span>
                          <span className="font-medium text-[var(--color-app-text-primary)]">
                            {info.subject || key}
                          </span>
                          {info.action ? (
                            <>
                              <span className="text-[var(--color-app-text-subtle)]">:</span>
                              <span className="text-app-muted">{info.action}</span>
                            </>
                          ) : null}
                          {info.scope ? (
                            <>
                              <span className="text-[var(--color-app-text-subtle)]">:</span>
                              <span className="text-app-muted">{info.scope}</span>
                            </>
                          ) : null}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeSelected(id)}
                          className="ml-1 inline-flex items-center justify-center rounded-full h-6 w-6 hover:bg-app-elevated"
                          disabled={isDisabled}
                        >
                          <X className="h-4 w-4 text-app-muted" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-app-default p-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-app-muted" />
                <div className="text-sm font-semibold text-[var(--color-app-text-primary)]">
                  Permissions
                </div>
                <span className="text-xs text-app-muted">({permissions.length})</span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full md:w-auto">
                <div className="relative w-full sm:w-[360px]">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-app-text-subtle)]">
                    <Search className="h-4 w-4" />
                  </span>
                  <Input
                    placeholder="Search permission..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="!rounded-xl !py-2 !pl-10"
                    allowClear
                    disabled={isDisabled}
                  />
                </div>

                <Button
                  type="default"
                  className="!rounded-xl"
                  onClick={clearSearchAndRefresh}
                  disabled={isDisabled}
                >
                  Refresh
                </Button>

                {showAddButton && !isDisabled && (
                  <Link href="/admin/permissions/form" scroll={false}>
                    <Button
                      type="primary"
                      className="!rounded-xl !bg-[var(--color-app-primary)] hover:!bg-[var(--color-app-secondary)] !border-none"
                      icon={<Plus className="h-4 w-4" />}
                    >
                      Create
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            <div className="mt-3 rounded-2xl border border-app-default overflow-hidden">
              {loading ? (
                <div className="flex items-center justify-center py-10">
                  <Spin />
                </div>
              ) : permissions.length === 0 ? (
                <div className="py-10">
                  <Empty description="No permissions found" />
                </div>
              ) : (
                <div className="divide-y divide-app-border-default">
                  {permissions.map(p => {
                    const selected = selectedIdSet.has(p.id);
                    const keyParts = splitKey(p.permissionKey);

                    return (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => !isDisabled && togglePermission(p.id)}
                        className={`w-full text-left px-4 py-3 transition flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${
                          selected ? 'bg-green-50' : 'bg-app-surface hover:bg-app-elevated'
                        } ${isDisabled ? 'opacity-70 cursor-not-allowed' : ''}`}
                        disabled={isDisabled}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`inline-flex items-center gap-2 rounded-lg px-2.5 py-1 border text-xs ${
                                selected
                                  ? 'border-green-200 bg-green-100 text-green-800'
                                  : 'border-app-default bg-app-elevated text-app-muted'
                              }`}
                            >
                              {iconForType(p.type)}
                              <span className="capitalize">
                                {(p.type || 'action').toLowerCase()}
                              </span>
                            </span>

                            <div className="flex items-center gap-2 min-w-0">
                              <span className="inline-flex items-center gap-2 text-[var(--color-app-text-primary)] font-semibold truncate">
                                <KeyRound className="h-4 w-4 text-[var(--color-app-text-subtle)]" />
                                <span className="truncate">{p.permissionKey}</span>
                              </span>
                              <div className="hidden md:flex items-center gap-1">
                                {badgeFromKey(p.permissionKey)}
                              </div>
                            </div>
                          </div>

                          <div className="mt-1 flex items-center gap-2 text-xs text-app-muted flex-wrap">
                            <span className="inline-flex items-center gap-1">
                              {iconForAction(p.action)}
                              <span className="font-medium text-app-muted">
                                {keyParts.action || p.action}
                              </span>
                            </span>
                            <span className="text-[var(--color-app-border-strong)]">•</span>
                            <span className="truncate">
                              <span className="text-app-muted">Subject:</span>{' '}
                              <span className="text-app-muted font-medium">
                                {keyParts.subject || p.subject}
                              </span>
                            </span>
                            {p.scope ? (
                              <>
                                <span className="text-[var(--color-app-border-strong)]">•</span>
                                <span className="inline-flex items-center gap-1">
                                  <span className="text-app-muted">Scope:</span>
                                  <span className="text-app-muted font-medium">{p.scope}</span>
                                </span>
                              </>
                            ) : null}
                          </div>

                          <div className="mt-2 flex md:hidden items-center gap-1 flex-wrap">
                            {badgeFromKey(p.permissionKey)}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {selected ? (
                            <span className="inline-flex items-center gap-1 text-green-700 text-xs font-semibold">
                              <CheckCircle2 className="h-4 w-4" />
                              Selected
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-app-muted text-xs">
                              <Plus className="h-4 w-4" />
                              Select
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="app-form-actions mt-4 gap-3">
            {mode === 'update' && !isEditMode && (
              <button
                type="button"
                onClick={() => setIsEditMode(true)}
                className="bg-app-primary text-white px-4 py-2 rounded hover:bg-[var(--color-app-secondary)] transition-colors"
              >
                Edit
              </button>
            )}
            {(isEditMode || mode === 'create') && (
              <Button
                type="primary"
                htmlType="submit"
                className="!bg-[var(--color-app-primary)] hover:!bg-[var(--color-app-secondary)] !border-none !shadow-sm px-6 py-2 min-w-32 !rounded-xl"
                size="large"
                disabled={!formik.isValid || formik.isSubmitting}
                loading={formik.isSubmitting}
              >
                {mode === 'create' ? 'Save Role' : 'Update Role'}
              </Button>
            )}
          </div>
        </Form>
      </FormikProvider>
    </div>
  );
};

export default RoleForm;
