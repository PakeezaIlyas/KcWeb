export function InstagramIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>;
}
export function FacebookIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4A20 20 0 0 0 14.3 4c-2.2 0-3.8 1.4-3.8 3.9v2.6H8v3h2.5V21h3z" /></svg>;
}
export function TiktokIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M16.6 3c.3 2.2 1.6 3.6 3.9 3.8v2.6a6.9 6.9 0 0 1-3.8-1.2v6.2c0 4-3.8 6.5-7.2 5.1-2.3-.9-3.7-3.4-3.2-6 .5-2.9 3.3-4.8 6.3-4.3v2.8c-1.6-.4-3.2.6-3.4 2.1-.3 1.7 1.2 3.1 2.8 2.8 1.2-.2 2-1.2 2-2.5V3h2.6z" /></svg>;
}
export function WhatsappIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 32 32" fill="currentColor" aria-hidden><path d="M16.04 3C8.84 3 3 8.83 3 16c0 2.3.6 4.55 1.75 6.53L3 29l6.65-1.7A13.03 13.03 0 0 0 16.04 29C23.2 29 29 23.17 29 16S23.2 3 16.04 3zm0 23.7c-2 0-3.95-.54-5.65-1.56l-.4-.24-3.95 1.01 1.05-3.84-.26-.4A10.64 10.64 0 0 1 5.3 16c0-5.9 4.82-10.7 10.74-10.7S26.7 10.1 26.7 16s-4.8 10.7-10.66 10.7zm5.87-8c-.32-.16-1.9-.94-2.2-1.04-.3-.1-.5-.16-.72.16-.2.32-.83 1.04-1.02 1.26-.18.2-.37.24-.7.08-.32-.16-1.36-.5-2.58-1.6-.95-.85-1.6-1.9-1.78-2.22-.18-.32-.02-.5.14-.66.15-.14.32-.37.48-.55.16-.2.2-.32.32-.54.1-.2.05-.4-.03-.55-.08-.16-.72-1.75-1-2.4-.25-.62-.52-.54-.72-.55h-.6c-.2 0-.55.08-.84.4-.28.32-1.1 1.07-1.1 2.6 0 1.54 1.12 3.02 1.28 3.23.16.2 2.2 3.36 5.33 4.7.74.32 1.32.52 1.77.66.75.24 1.43.2 1.97.12.6-.1 1.9-.78 2.16-1.53.27-.75.27-1.4.2-1.53-.07-.14-.28-.22-.6-.38z" /></svg>;
}

/** Simple, brand-neutral payment badges (text marks, not official logos). */
export function PaymentBadges({ methods }: { methods: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {methods.map(m => (
        <span key={m} className="rounded-md border border-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70">{m}</span>
      ))}
    </div>
  );
}
