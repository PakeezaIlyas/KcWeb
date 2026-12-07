import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="container-lux flex min-h-[70vh] flex-col items-center justify-center gap-5 pt-[84px] text-center">
      <p className="eyebrow">404</p>
      <h1 className="font-display text-5xl md:text-6xl">This piece has moved on</h1>
      <p className="max-w-md text-stone">The page you are looking for is no longer available.</p>
      <ButtonLink href="/shop" className="mt-4">Explore the collection</ButtonLink>
    </div>
  );
}
