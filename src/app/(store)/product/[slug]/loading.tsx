export default function Loading() {
  return (
    <div className="container-lux grid gap-12 pb-20 pt-[120px] lg:grid-cols-[1.15fr_0.85fr]">
      <div className="skeleton aspect-[4/5] !rounded-[28px]" />
      <div className="flex flex-col gap-5">
        <div className="skeleton h-3 w-24" /><div className="skeleton h-12 w-4/5" /><div className="skeleton h-7 w-1/3" />
        <div className="skeleton h-4 w-1/2" /><div className="skeleton mt-6 h-[52px] w-full !rounded-full" /><div className="skeleton h-[52px] w-full !rounded-full" />
        <div className="skeleton mt-6 h-40 w-full" />
      </div>
    </div>
  );
}
