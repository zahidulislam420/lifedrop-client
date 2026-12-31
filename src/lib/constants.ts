export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export const USER_ROLES = ["donor", "volunteer", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ["active", "blocked"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const REQUEST_STATUSES = [
  "pending",
  "inprogress",
  "done",
  "canceled",
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  donor: "Donor",
  volunteer: "Volunteer",
  admin: "Admin",
};

export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  active: "Active",
  blocked: "Blocked",
};

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
};

export type ChipColor =
  | "default"
  | "accent"
  | "success"
  | "warning"
  | "danger";

export const REQUEST_STATUS_COLORS: Record<RequestStatus, ChipColor> = {
  pending: "warning",
  inprogress: "accent",
  done: "success",
  canceled: "default",
};

export const ROLE_COLORS: Record<UserRole, ChipColor> = {
  donor: "default",
  volunteer: "accent",
  admin: "danger",
};

export const USER_STATUS_COLORS: Record<UserStatus, ChipColor> = {
  active: "success",
  blocked: "danger",
};

/** Whole-blood compatibility (recipient group → groups that can donate). */
export const CAN_RECEIVE_FROM: Record<BloodGroup, BloodGroup[]> = {
  "A+": ["A+", "A-", "O+", "O-"],
  "A-": ["A-", "O-"],
  "B+": ["B+", "B-", "O+", "O-"],
  "B-": ["B-", "O-"],
  "AB+": ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
  "AB-": ["A-", "B-", "AB-", "O-"],
  "O+": ["O+", "O-"],
  "O-": ["O-"],
};

/** Whole-blood compatibility (donor group → recipient groups that can receive). */
export const CAN_DONATE_TO: Record<BloodGroup, BloodGroup[]> = {
  "A+": ["A+", "AB+"],
  "A-": ["A+", "A-", "AB+", "AB-"],
  "B+": ["B+", "AB+"],
  "B-": ["B+", "B-", "AB+", "AB-"],
  "AB+": ["AB+"],
  "AB-": ["AB+", "AB-"],
  "O+": ["A+", "B+", "AB+", "O+"],
  "O-": ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
};

export const CONTACT_PHONE = "+880 1700-000000";
export const CONTACT_EMAIL = "hello@lifedrop.app";
