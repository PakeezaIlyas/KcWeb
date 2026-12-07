import { SkeletonGrid } from "@/components/store/ProductCard";

export default function Loading() {
  return (
    <div>
      <div className="skeleton h-[100svh] !rounded-none" />
      <div className="container-lux py-20"><SkeletonGrid count={4} /></div>
    </div>
  );
}
