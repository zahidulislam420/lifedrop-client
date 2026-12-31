"use client";

import { useCallback, useEffect, useRef, useState, type Key } from "react";
import {
  Button,
  Dropdown,
  Input,
  Label,
  TextField,
} from "@heroui/react";
import {
  EllipsisVertical,
  Loader2,
  Search,
  ShieldBan,
  ShieldCheck,
  UserCog,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { AccessDenied } from "@/components/dashboard/access-denied";
import { useToast } from "@/components/providers/toast-provider";
import { RoleChip, UserStatusChip } from "@/components/ui/chips";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageHeader } from "@/components/ui/page-header";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { EmptyState, ErrorState, SkeletonBlock } from "@/components/ui/states";
import { UserAvatar } from "@/components/ui/user-avatar";
import { apiFetch, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import {
  ROLE_LABELS,
  USER_STATUSES,
  USER_STATUS_LABELS,
  type UserRole,
  type UserStatus,
} from "@/lib/constants";
import { formatDate } from "@/lib/format";
import type { Paginated, User } from "@/lib/types";

const PAGE_SIZE = 8;

type StatusFilter = "all" | UserStatus;
type FilterOption = { value: StatusFilter; label: string };

const FILTER_OPTIONS: FilterOption[] = [
  { value: "all", label: "All" },
  ...USER_STATUSES.map((status) => ({
    value: status,
    label: USER_STATUS_LABELS[status],
  })),
];

type RowAction =
  | { kind: "status"; status: UserStatus }
  | { kind: "role"; role: UserRole };

interface PendingState {
  id: string;
  kind: RowAction["kind"];
}

export function AllUsers() {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role !== "admin") {
    return <AccessDenied role={user.role} />;
  }
  return <AllUsersTable viewerId={user.id} />;
}

function AllUsersTable({ viewerId }: { viewerId: string }) {
  const { toast } = useToast();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState<Paginated<User> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingState | null>(null);
  const [confirmUser, setConfirmUser] = useState<User | null>(null);
  // Tracks the latest request so an earlier in-flight response can't overwrite a newer one.
  const requestSeq = useRef(0);

  // Debounce the search box so typing doesn't fire a request per keystroke.
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) return;
    const timer = setTimeout(() => {
      setSearch(trimmed);
      setPage(1);
      setLoading(true);
      setError(null);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, search]);

  useEffect(() => {
    const controller = new AbortController();
    const seq = requestSeq.current + 1;
    requestSeq.current = seq;

    apiFetch<Paginated<User>>("/users", {
      query: {
        page,
        limit: PAGE_SIZE,
        status: status === "all" ? undefined : status,
        search: search || undefined,
      },
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted || requestSeq.current !== seq) return;
        if (result.items.length === 0 && result.totalPages > 0 && page > result.totalPages) {
          setPage(result.totalPages);
          return;
        }
        setData(result);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || requestSeq.current !== seq) return;
        setError(errorMessage(err, "Could not load users. Please try again."));
        setLoading(false);
      });

    return () => controller.abort();
  }, [page, status, search, reloadKey]);

  const loadLatest = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  const changeStatus = (next: StatusFilter) => {
    if (next === status) return;
    setStatus(next);
    setPage(1);
    setLoading(true);
    setError(null);
  };

  const applySearchNow = () => {
    const trimmed = searchInput.trim();
    if (trimmed === search) return;
    setSearch(trimmed);
    setPage(1);
    setLoading(true);
    setError(null);
  };

  const clearSearch = () => {
    setSearchInput("");
    if (search !== "") {
      setSearch("");
      setPage(1);
      setLoading(true);
      setError(null);
    }
  };

  const goToPage = (next: number) => {
    if (next === page) return;
    setLoading(true);
    setError(null);
    setPage(next);
  };

  async function perform(target: User, action: RowAction) {
    setPending({ id: target.id, kind: action.kind });
    try {
      const updated =
        action.kind === "role"
          ? await apiFetch<User>(`/users/${target.id}/role`, {
              method: "PATCH",
              body: { role: action.role },
            })
          : await apiFetch<User>(`/users/${target.id}/status`, {
              method: "PATCH",
              body: { status: action.status },
            });
      setConfirmUser(null);
      setData((current) =>
        current
          ? {
              ...current,
              items: current.items.map((item) =>
                item.id === updated.id ? updated : item,
              ),
            }
          : current,
      );
      // When a status filter is active, a user that no longer matches drops out of the list.
      if (status !== "all" && updated.status !== status) {
        setLoading(true);
        setError(null);
        setReloadKey((key) => key + 1);
      }
      if (action.kind === "role") {
        toast({
          title: "Role updated",
          description: `${updated.name} is now ${ROLE_LABELS[action.role] === "Admin" ? "an" : "a"} ${ROLE_LABELS[action.role]}.`,
          variant: "success",
        });
      } else if (action.status === "blocked") {
        toast({
          title: "User blocked",
          description: `${updated.name} can no longer sign in.`,
          variant: "success",
        });
      } else {
        toast({
          title: "User unblocked",
          description: `${updated.name} can sign in again.`,
          variant: "success",
        });
      }
    } catch (err) {
      toast({
        title: "Could not update the user",
        description: errorMessage(err, "Please try again in a moment."),
        variant: "error",
      });
    } finally {
      setPending(null);
    }
  }

  const confirmBusy = pending !== null && confirmUser?.id === pending.id;
  const activeStatusLabel = status === "all" ? "All" : USER_STATUS_LABELS[status];
  const hasFilters = status !== "all" || search !== "";

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="All Users"
        description="Every LifeDrop account. Block or unblock people and promote donors to volunteers or admins."
      />

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter users by status"
          className="inline-flex flex-wrap gap-1 self-start rounded-2xl border border-border bg-surface p-1"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = option.value === status;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => changeStatus(option.value)}
                className={`inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                  active
                    ? "bg-brand-soft text-brand-soft-foreground"
                    : "text-muted hover:bg-surface-secondary hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <form
            role="search"
            aria-label="Search users"
            onSubmit={(event) => {
              event.preventDefault();
              applySearchNow();
            }}
            className="w-full sm:w-72"
          >
            <TextField
              value={searchInput}
              onChange={setSearchInput}
              type="search"
              fullWidth
            >
              <Input
                placeholder="Search by name or email"
                aria-label="Search users by name or email"
                className="h-11"
              />
            </TextField>
          </form>
          {searchInput ? (
            <Button
              variant="tertiary"
              size="sm"
              className="self-start sm:self-auto"
              onPress={clearSearch}
            >
              <X aria-hidden="true" className="size-4" />
              Clear
            </Button>
          ) : null}
        </div>
      </div>

      {data && !loading && !error ? (
        <p className="mt-3 text-sm text-muted" aria-live="polite">
          {data.total} {data.total === 1 ? "user" : "users"}
          {status === "all" ? "" : ` · ${activeStatusLabel}`}
          {search ? ` · “${search}”` : ""}
        </p>
      ) : null}

      <div className="mt-5">
        {loading ? (
          <UsersTableSkeleton rows={5} />
        ) : error ? (
          <ErrorState
            title="Could not load users"
            message={error}
            onRetry={loadLatest}
          />
        ) : !data || data.items.length === 0 ? (
          hasFilters ? (
            <EmptyState
              icon={<Search aria-hidden="true" className="size-5" />}
              title="No users match these filters"
              description="Try a different status, a shorter search term, or clear everything to see all accounts."
              action={
                <button
                  type="button"
                  onClick={() => {
                    clearSearch();
                    changeStatus("all");
                  }}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 text-sm font-semibold text-foreground transition-colors hover:border-brand/50 hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <EmptyState
              icon={<Users aria-hidden="true" className="size-5" />}
              title="No users yet"
              description="Accounts will show up here as soon as people register for LifeDrop."
            />
          )
        ) : (
          <>
            <UsersTable
              users={data.items}
              viewerId={viewerId}
              pending={pending}
              onAction={(target, action) => {
                if (action.kind === "status" && action.status === "blocked") {
                  setConfirmUser(target);
                  return;
                }
                void perform(target, action);
              }}
            />
            <PaginationBar
              page={data.page}
              totalPages={data.totalPages}
              total={data.total}
              onPageChange={goToPage}
              className="mt-6 justify-center"
            />
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirmUser !== null}
        onOpenChange={(open) => {
          if (!open && !confirmBusy) setConfirmUser(null);
        }}
        title="Block this user?"
        description={
          confirmUser
            ? `${confirmUser.name} won't be able to sign in or use LifeDrop until you unblock them.`
            : ""
        }
        confirmLabel="Block user"
        cancelLabel="Keep active"
        tone="danger"
        isPending={confirmBusy}
        onConfirm={() => {
          if (!confirmUser) return;
          void perform(confirmUser, { kind: "status", status: "blocked" });
        }}
      />
    </div>
  );
}

interface UsersTableProps {
  users: User[];
  viewerId: string;
  pending: PendingState | null;
  onAction: (user: User, action: RowAction) => void;
}

function RowMenu({
  user,
  isSelf,
  busy,
  onAction,
}: {
  user: User;
  isSelf: boolean;
  busy: boolean;
  onAction: (user: User, action: RowAction) => void;
}) {
  if (isSelf) {
    return (
      <span className="text-xs font-medium text-muted" aria-label="This is you">
        You
      </span>
    );
  }

  const handleAction = (key: Key) => {
    const id = String(key);
    if (id === "block") onAction(user, { kind: "status", status: "blocked" });
    else if (id === "unblock") onAction(user, { kind: "status", status: "active" });
    else if (id === "make-volunteer") onAction(user, { kind: "role", role: "volunteer" });
    else if (id === "make-admin") onAction(user, { kind: "role", role: "admin" });
  };

  return (
    <Dropdown>
      <Button
        variant="ghost"
        isIconOnly
        isDisabled={busy}
        aria-label={`Actions for ${user.name}`}
        className="size-11 rounded-xl border border-border bg-background text-foreground hover:bg-surface-secondary"
      >
        {busy ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <EllipsisVertical className="size-4" aria-hidden="true" />
        )}
      </Button>
      <Dropdown.Popover placement="bottom end">
        <Dropdown.Menu onAction={handleAction}>
          {user.status === "active" ? (
            <Dropdown.Item id="block" textValue="Block user" variant="danger">
              <ShieldBan className="size-4" aria-hidden="true" />
              <Label>Block user</Label>
            </Dropdown.Item>
          ) : (
            <Dropdown.Item id="unblock" textValue="Unblock user">
              <ShieldCheck className="size-4 text-muted" aria-hidden="true" />
              <Label>Unblock user</Label>
            </Dropdown.Item>
          )}
          {user.role === "donor" ? (
            <Dropdown.Item id="make-volunteer" textValue="Make volunteer">
              <UserCog className="size-4 text-muted" aria-hidden="true" />
              <Label>Make Volunteer</Label>
            </Dropdown.Item>
          ) : null}
          {user.role !== "admin" ? (
            <Dropdown.Item id="make-admin" textValue="Make admin">
              <UsersRound className="size-4 text-muted" aria-hidden="true" />
              <Label>Make Admin</Label>
            </Dropdown.Item>
          ) : null}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}

function UsersTable({ users, viewerId, pending, onAction }: UsersTableProps) {
  return (
    <>
      {/* ─── Desktop / tablet table ─── */}
      <div
        role="region"
        aria-label="Users table"
        tabIndex={0}
        className="hidden overflow-x-auto rounded-2xl border border-border bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:block"
      >
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="bg-surface-secondary/70 text-xs tracking-wider text-muted uppercase">
              <th scope="col" className="px-4 py-3 font-medium">User</th>
              <th scope="col" className="px-4 py-3 font-medium">Email</th>
              <th scope="col" className="px-4 py-3 font-medium">Role</th>
              <th scope="col" className="px-4 py-3 font-medium">Status</th>
              <th scope="col" className="px-4 py-3 font-medium">Joined</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-t border-border align-middle">
                <td className="max-w-[220px] px-4 py-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar src={user.avatar} name={user.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {user.bloodGroup} · {user.upazila}, {user.district}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="max-w-[220px] px-4 py-3">
                  <span className="block truncate text-muted">{user.email}</span>
                </td>
                <td className="px-4 py-3">
                  <RoleChip role={user.role} />
                </td>
                <td className="px-4 py-3">
                  <UserStatusChip status={user.status} />
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-muted">
                  {formatDate(user.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">
                    <RowMenu
                      user={user}
                      isSelf={user.id === viewerId}
                      busy={pending?.id === user.id}
                      onAction={onAction}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ─── Mobile cards ─── */}
      <ul className="grid gap-3 md:hidden">
        {users.map((user) => (
          <li
            key={user.id}
            className="rounded-2xl border border-border bg-surface p-4"
          >
            <div className="flex items-start gap-3">
              <UserAvatar src={user.avatar} name={user.name} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-foreground">{user.name}</p>
                <p className="truncate text-xs text-muted">{user.email}</p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <RoleChip role={user.role} />
                  <UserStatusChip status={user.status} />
                </div>
              </div>
              <RowMenu
                user={user}
                isSelf={user.id === viewerId}
                busy={pending?.id === user.id}
                onAction={onAction}
              />
            </div>
            <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border pt-3 text-xs text-muted">
              <span>
                {user.bloodGroup} · {user.upazila}, {user.district}
              </span>
              <span aria-hidden="true">·</span>
              <span>Joined {formatDate(user.createdAt)}</span>
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}

const USERS_SKELETON_GRID =
  "grid grid-cols-[1.4fr_1.3fr_0.7fr_0.7fr_0.8fr_auto] items-center gap-4";

function UsersTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <p className="mb-3 flex items-center gap-2 text-sm text-muted">
        <Loader2 className="size-4 shrink-0 animate-spin text-brand" aria-hidden />
        <span>Loading users…</span>
      </p>

      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface md:block">
        <div className="overflow-x-auto">
          <div className="min-w-[760px]">
            <div className={`${USERS_SKELETON_GRID} bg-surface-secondary/70 px-4 py-3.5`}>
              {Array.from({ length: 6 }, (_, i) => (
                <SkeletonBlock
                  key={i}
                  className={`h-3 ${i === 5 ? "ml-auto w-16" : "w-16"}`}
                />
              ))}
            </div>
            {Array.from({ length: rows }, (_, row) => (
              <div
                key={row}
                className={`${USERS_SKELETON_GRID} border-t border-border px-4 py-4`}
              >
                <div className="flex items-center gap-3">
                  <SkeletonBlock className="size-9 shrink-0 rounded-full" />
                  <SkeletonBlock className="h-3.5 w-28" />
                </div>
                <SkeletonBlock className="h-3.5 w-36" />
                <SkeletonBlock className="h-6 w-16 rounded-full" />
                <SkeletonBlock className="h-6 w-16 rounded-full" />
                <SkeletonBlock className="h-3.5 w-20" />
                <SkeletonBlock className="ml-auto size-8 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <ul className="grid gap-3 md:hidden">
        {Array.from({ length: Math.min(rows, 3) }, (_, i) => (
          <li key={i} className="rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-start gap-3">
              <SkeletonBlock className="size-10 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <SkeletonBlock className="h-4 w-32" />
                <SkeletonBlock className="h-3 w-40" />
                <div className="flex gap-1.5 pt-1">
                  <SkeletonBlock className="h-6 w-16 rounded-full" />
                  <SkeletonBlock className="h-6 w-16 rounded-full" />
                </div>
              </div>
              <SkeletonBlock className="size-8 rounded-lg" />
            </div>
            <div className="mt-3 border-t border-border pt-3">
              <SkeletonBlock className="h-3 w-2/3" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
