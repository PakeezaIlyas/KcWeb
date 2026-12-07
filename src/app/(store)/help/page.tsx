import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { waLink } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Help & Policies", description: "Shipping, returns, size guide and contact for Karan Collection." };

export default async function HelpPage() {
  const s = await getSettings();
  const blocks = [
    { id: "shipping", title: "Shipping & delivery", body: `${s.policies.shipping}\n\nTypical delivery time: ${s.shipping.deliveryTime}.` + (s.shipping.freeOver ? `\nFree shipping on orders over Rs. ${s.shipping.freeOver.toLocaleString()}.` : "") },
    { id: "returns", title: "Returns & exchanges", body: s.policies.returns },
    { id: "size-guide", title: "Size guide", body: s.policies.sizeGuide },
  ];
  return (
    <div className="pt-[84px]">
      <div className="container-lux grid gap-16 py-14 md:py-20 lg:grid-cols-[320px_1fr]">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">Customer care</p>
          <h1 className="mt-4 font-display text-5xl">Help</h1>
          <nav className="mt-8 flex flex-col gap-3 text-sm">
            {blocks.map(b => <a key={b.id} href={`#${b.id}`} className="link-underline w-fit">{b.title}</a>)}
            <a href="#contact" className="link-underline w-fit">Contact</a>
          </nav>
        </aside>
        <div className="flex flex-col gap-6">
          {blocks.map(b => (
            <Reveal key={b.id}>
              <section id={b.id} className="scroll-mt-28 rounded-[28px] bg-white p-8 shadow-soft md:p-10">
                <h2 className="font-display text-3xl">{b.title}</h2>
                <p className="mt-5 whitespace-pre-line leading-relaxed text-stone">{b.body}</p>
              </section>
            </Reveal>
          ))}
          <Reveal>
            <section id="contact" className="scroll-mt-28 rounded-[28px] bg-ink p-8 text-white md:p-10">
              <h2 className="font-display text-3xl">Talk to us</h2>
              <p className="mt-4 text-white/65">Call {s.store.phone}{s.store.email ? ` or email ${s.store.email}` : ""}. The fastest way to reach us is WhatsApp.</p>
              <ButtonLink href={waLink(s.store.whatsapp, "Assalam o Alaikum! I need help with an order.")} target="_blank" variant="gold" className="mt-7">Chat on WhatsApp</ButtonLink>
            </section>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
