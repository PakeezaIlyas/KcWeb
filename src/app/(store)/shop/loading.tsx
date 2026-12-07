import { SkeletonGrid } from "@/components/store/ProductCard";

export default function Loading() {
  return (
    <div className="pt-[84px]">
      <div className="bg-beige/70"><div className="container-lux py-16 md:py-24"><div className="skeleton h-3 w-24" /><div className="skeleton mt-5 h-14 w-2/3 max-w-lg" /></div></div>
      <div className="container-lux py-16"><SkeletonGrid /></div>
    </div>
  );
}
