import Image from "next/image";

export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-ink p-5">
      <div className="pointer-events-none absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-gold/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[520px] w-[520px] rounded-full bg-gold/10 blur-3xl" />
      <div className="relative w-full max-w-md rounded-[28px] border border-white/10 bg-white/[0.06] p-9 text-white shadow-lift backdrop-blur-2xl">
        <Image src="/images/karan-logo-sm.png" alt="Karan Collection" width={420} height={231} priority className="mx-auto h-20 w-auto" />
        <h1 className="mt-7 text-center font-display text-3xl">{title}</h1>
        {subtitle && <p className="mt-2 text-center text-sm text-white/55">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}

export const darkField = "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-gold focus:ring-4 focus:ring-gold/15";
