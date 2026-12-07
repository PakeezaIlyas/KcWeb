import { requirePage } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  await requirePage("settings.edit");
  const settings = await getSettings();
  const env = {
    stripe: !!process.env.STRIPE_SECRET_KEY,
    paypal: !!process.env.PAYPAL_CLIENT_ID && !!process.env.PAYPAL_CLIENT_SECRET,
    cloudinary: !!process.env.CLOUDINARY_CLOUD_NAME,
    smtp: !!process.env.SMTP_HOST,
  };
  return (<div><PageHeader title="Settings" subtitle="Store details, shipping, payments and content." /><SettingsForm initial={settings} env={env} /></div>);
}
