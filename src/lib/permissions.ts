import type { Role } from "@/db/schema";

export const PERMISSIONS = {
  "dashboard": ["owner", "manager", "staff"],
  "products.view": ["owner", "manager", "staff"],
  "products.edit": ["owner", "manager"],
  "products.delete": ["owner", "manager"],
  "orders.view": ["owner", "manager", "staff"],
  "orders.edit": ["owner", "manager", "staff"],
  "customers.view": ["owner", "manager", "staff"],
  "customers.edit": ["owner", "manager"],
  "inventory.edit": ["owner", "manager", "staff"],
  "marketing.edit": ["owner", "manager"],   // coupons, banners, reviews, categories
  "reports.view": ["owner", "manager"],
  "settings.edit": ["owner"],
  "staff.manage": ["owner"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: Role, perm: Permission): boolean {
  return (PERMISSIONS[perm] as readonly Role[]).includes(role);
}
