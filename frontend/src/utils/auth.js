export function normalizeRole(role) {
  return (role || '').toString().trim().toUpperCase();
}

export function getDefaultRouteForRole(role) {
  const normalized = normalizeRole(role);
  if (normalized === 'ADMIN') return '/admin';
  if (normalized === 'TECHNICIAN') return '/technician';
  return '/home';
}

export function toRoleLabel(role) {
  const normalized = normalizeRole(role);
  if (normalized === 'ADMIN') return 'Admin';
  if (normalized === 'TECHNICIAN') return 'Technician';
  return 'Student';
}

export function toStatusLabel(status) {
  const normalized = (status || '').toString().trim().toUpperCase();
  if (!normalized) return 'Pending';
  return normalized.charAt(0) + normalized.slice(1).toLowerCase();
}
