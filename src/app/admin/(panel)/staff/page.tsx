import { asc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requirePage } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { StaffManager } from "@/components/admin/StaffManager";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const { user } = await requirePage("staff.manage");
  const db = await getDb();
  const rows = await db.select().from(schema.users).orderBy(asc(schema.users.createdAt));
  return (
    <div>
      <PageHeader title="Staff & Roles" subtitle="Give your team their own sign-in with only the access they need." />
      <StaffManager me={user.id} users={rows.map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role, active: u.active, lastLoginAt: u.lastLoginAt?.toISOString() ?? null }))} />
    </div>
  );
}
