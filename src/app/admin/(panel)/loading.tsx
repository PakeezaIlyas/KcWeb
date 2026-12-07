export default function Loading() {
  return (
    <div className="flex flex-col gap-6">
      <div className="skeleton h-9 w-64 !rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="skeleton h-28 !rounded-2xl" />)}</div>
      <div className="skeleton h-80 !rounded-2xl" />
    </div>
  );
}
