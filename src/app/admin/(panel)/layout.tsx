import { requirePage } from "@/lib/auth";
import { Shell } from "@/components/admin/Shell";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requirePage("dashboard");
  return <Shell user={{ name: user.name, email: user.email, role: user.role }}>{children}</Shell>;
}
