import { getCategories } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { StoreProvider } from "@/components/store/StoreProvider";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { CartDrawer } from "@/components/store/CartDrawer";
import { QuickView } from "@/components/store/QuickView";
import { SearchOverlay } from "@/components/store/SearchOverlay";
import { Toast } from "@/components/store/Toast";
import { Splash } from "@/components/store/Splash";
import { Tracker } from "@/components/store/Tracker";
import { WhatsappIcon } from "@/components/ui/Social";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  const info = {
    whatsapp: settings.store.whatsapp, phone: settings.store.phone, currency: settings.store.currency,
    freeOver: settings.shipping.freeOver, flatRate: settings.shipping.flatRate,
  };
  return (
    <StoreProvider info={info}>
      <Splash />
      <Tracker />
      <Navbar categories={categories.map(c => ({ name: c.name, slug: c.slug, image: c.image, count: c.count }))} />
      <main className="min-h-[60vh]">{children}</main>
      <Footer settings={settings} categories={categories} />
      <CartDrawer />
      <QuickView />
      <SearchOverlay />
      <Toast />
      <a href={`https://wa.me/${settings.store.whatsapp}?text=${encodeURIComponent(`Assalam o Alaikum! I would like to know more about ${settings.store.name}.`)}`}
        target="_blank" rel="noopener" aria-label="Chat on WhatsApp"
        className="fixed bottom-6 right-6 z-40 grid h-14 w-14 animate-float place-items-center rounded-full bg-[#25d366] text-white shadow-lift transition hover:scale-110">
        <WhatsappIcon size={26} />
      </a>
    </StoreProvider>
  );
}
