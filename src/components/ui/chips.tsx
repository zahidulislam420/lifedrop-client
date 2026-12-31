import { Chip } from "@heroui/react";
import {
  REQUEST_STATUS_COLORS,
  REQUEST_STATUS_LABELS,
  ROLE_COLORS,
  ROLE_LABELS,
  USER_STATUS_COLORS,
  USER_STATUS_LABELS,
  type RequestStatus,
  type UserRole,
  type UserStatus,
} from "@/lib/constants";

interface ChipProps {
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "tertiary" | "soft";
}

export function StatusChip({
  status,
  size = "sm",
  variant = "soft",
}: ChipProps & { status: RequestStatus }) {
  return (
    <Chip color={REQUEST_STATUS_COLORS[status]} size={size} variant={variant}>
      {REQUEST_STATUS_LABELS[status]}
    </Chip>
  );
}

export function RoleChip({
  role,
  size = "sm",
  variant = "soft",
}: ChipProps & { role: UserRole }) {
  return (
    <Chip color={ROLE_COLORS[role]} size={size} variant={variant}>
      {ROLE_LABELS[role]}
    </Chip>
  );
}

export function UserStatusChip({
  status,
  size = "sm",
  variant = "soft",
}: ChipProps & { status: UserStatus }) {
  return (
    <Chip color={USER_STATUS_COLORS[status]} size={size} variant={variant}>
      {USER_STATUS_LABELS[status]}
    </Chip>
  );
}
