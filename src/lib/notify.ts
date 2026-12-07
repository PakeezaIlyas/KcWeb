import "server-only";
import { getDb, schema } from "@/db";

type NotificationType = (typeof schema.notifications.$inferInsert)["type"];

export async function notify(type: NotificationType, title: string, body = "", link = "") {
  const db = await getDb();
  await db.insert(schema.notifications).values({ type, title, body, link });
  if (process.env.ADMIN_NOTIFY_EMAIL && (type === "order" || type === "cancel" || type === "stock")) {
    const { sendMail } = await import("./mail");
    const base = process.env.SITE_URL || "";
    sendMail(process.env.ADMIN_NOTIFY_EMAIL, `[Karan Collection] ${title}`, `${body}\n\n${base}${link}`).catch(console.error);
  }
}
