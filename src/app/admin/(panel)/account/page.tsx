import { and, desc, eq, gt } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requirePage } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { PasswordForm, ProfileForm, SessionList } from "@/components/admin/AccountForms";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const s = await requirePage("dashboard");
  const db = await getDb();
  const rows = await db.select().from(schema.sessions).where(and(eq(schema.sessions.userId, s.user.id), gt(schema.sessions.expiresAt, new Date()))).orderBy(desc(schema.sessions.lastSeenAt));
  return (
    <div>
      <PageHeader title="My account" subtitle={`Signed in as ${s.user.email} (${s.user.role})`} />
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="flex flex-col gap-6"><ProfileForm name={s.user.name} email={s.user.email} /><PasswordForm /></div>
        <SessionList sessions={rows.map(r => ({ id: r.id, current: r.id === s.sessionId, userAgent: r.userAgent, ip: r.ip, lastSeenAt: r.lastSeenAt.toISOString() }))} />
      </div>
    </div>
  );
}
