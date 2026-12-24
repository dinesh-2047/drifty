import { ROLE_PERMISSIONS, ROLES, STAFF_ROLES } from "@/constants";

export function isStaffRole(role) {
  return STAFF_ROLES.includes(role);
}

export function hasPermission(userOrRole, permission) {
  const role =
    typeof userOrRole === "string" ? userOrRole : userOrRole?.role;
  if (!role) return false;
  if (role === ROLES.SUPER_ADMIN) return true;
  const custom =
    typeof userOrRole === "object" && Array.isArray(userOrRole?.permissions)
      ? userOrRole.permissions
      : [];
  if (custom.includes(permission)) return true;
  const rolePerms = ROLE_PERMISSIONS[role] || [];
  return rolePerms.includes(permission);
}

export function hasAnyPermission(userOrRole, permissions = []) {
  return permissions.some((p) => hasPermission(userOrRole, p));
}

