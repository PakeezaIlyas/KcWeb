import clsx from "clsx";

export function Table({ head, children, className }: { head: React.ReactNode[]; children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx("overflow-x-auto rounded-2xl border border-black/[0.06] bg-white", className)}>
      <table className={clsx("w-full text-left text-sm", head.length >= 5 && "min-w-[720px]")}>
        <thead className="border-b border-black/[0.06] bg-black/[0.015] text-xs uppercase tracking-wide text-stone">
          <tr>{head.map((h, i) => <th key={i} className="px-4 py-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-black/[0.05]">{children}</tbody>
      </table>
    </div>
  );
}
export const td = "px-4 py-3 align-middle";
