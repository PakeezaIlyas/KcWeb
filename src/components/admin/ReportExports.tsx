"use client";

import { useState } from "react";
import { FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import type { ReportData } from "@/lib/reports";
import { Btn, useToast } from "./ui";

type Sheet = { title: string; columns: { header: string; key: string; money?: boolean; width?: number }[]; rows: Record<string, unknown>[] };

function sheets(r: ReportData): Sheet[] {
  const s = r.summary;
  return [
    { title: "Summary", columns: [{ header: "Metric", key: "k", width: 28 }, { header: "Value", key: "v", width: 20 }], rows: [
      { k: "Period", v: `${r.from} to ${r.to}` }, { k: "Revenue (Rs.)", v: s.revenue }, { k: "Orders (all)", v: s.orders },
      { k: "Orders (excluding cancelled/refunded)", v: s.liveOrders }, { k: "Cancelled / refunded", v: s.cancelled },
      { k: "Average order (Rs.)", v: s.averageOrder }, { k: "Units sold", v: s.units }, { k: "Discounts given (Rs.)", v: s.discounts },
      { k: "Shipping charged (Rs.)", v: s.shipping }, { k: "New customers", v: s.newCustomers },
    ] },
    { title: "Sales by day", columns: [{ header: "Date", key: "day", width: 14 }, { header: "Orders", key: "orders" }, { header: "Revenue", key: "revenue", money: true }, { header: "Discounts", key: "discounts", money: true }, { header: "Shipping", key: "shipping", money: true }], rows: r.daily },
    { title: "Orders", columns: [
      { header: "Order", key: "number", width: 14 }, { header: "Date", key: "date", width: 18 }, { header: "Customer", key: "customer", width: 22 }, { header: "Phone", key: "phone", width: 16 },
      { header: "City", key: "city", width: 14 }, { header: "Items", key: "items" }, { header: "Subtotal", key: "subtotal", money: true }, { header: "Discount", key: "discount", money: true },
      { header: "Shipping", key: "shipping", money: true }, { header: "Total", key: "total", money: true }, { header: "Payment", key: "payment", width: 18 },
      { header: "Paid", key: "paymentStatus" }, { header: "Status", key: "status", width: 16 },
    ], rows: r.orders.map(o => ({ ...o, date: new Date(o.date).toLocaleString("en-GB") })) },
    { title: "Products", columns: [{ header: "Product", key: "name", width: 40 }, { header: "Units sold", key: "units" }, { header: "Revenue", key: "revenue", money: true }], rows: r.products },
    { title: "Customers", columns: [{ header: "Customer", key: "name", width: 24 }, { header: "Phone", key: "phone", width: 16 }, { header: "City", key: "city", width: 14 }, { header: "Orders", key: "orders" }, { header: "Spent", key: "spent", money: true }], rows: r.customers },
    { title: "Payment methods", columns: [{ header: "Method", key: "method", width: 26 }, { header: "Orders", key: "orders" }, { header: "Revenue", key: "revenue", money: true }], rows: r.byPayment },
  ];
}

function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function ReportExports({ report }: { report: ReportData }) {
  const toast = useToast();
  const [busy, setBusy] = useState<"" | "xlsx" | "pdf">("");
  const name = `karan-collection-report_${report.from}_${report.to}`;

  const excel = async () => {
    setBusy("xlsx");
    try {
      const ExcelJS = (await import("exceljs")).default;
      const wb = new ExcelJS.Workbook();
      wb.creator = "Karan Collection";
      for (const sh of sheets(report)) {
        const ws = wb.addWorksheet(sh.title);
        ws.columns = sh.columns.map(c => ({ header: c.header, key: c.key, width: c.width ?? 12, style: c.money ? { numFmt: "#,##0" } : {} }));
        ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
        ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF111111" } };
        ws.addRows(sh.rows);
        ws.views = [{ state: "frozen", ySplit: 1 }];
      }
      const buf = await wb.xlsx.writeBuffer();
      download(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `${name}.xlsx`);
    } catch (e) {
      toast(`Excel export failed: ${(e as Error).message}`, "error");
    } finally { setBusy(""); }
  };

  const pdf = async () => {
    setBusy("pdf");
    try {
      const { jsPDF } = await import("jspdf");
      const autoTable = (await import("jspdf-autotable")).default;
      const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
      doc.setFont("helvetica", "bold"); doc.setFontSize(18); doc.text("Karan Collection: Sales Report", 40, 48);
      doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(120); doc.text(`${report.from} to ${report.to}  ·  generated ${new Date().toLocaleString("en-GB")}`, 40, 66);
      doc.setTextColor(0);
      const fmt = (v: unknown, money?: boolean) => money && typeof v === "number" ? `Rs. ${v.toLocaleString("en-US")}` : String(v ?? "");
      let y = 86;
      for (const sh of sheets(report)) {
        if (!sh.rows.length) continue;
        doc.setFont("helvetica", "bold"); doc.setFontSize(12);
        if (y > 500) { doc.addPage(); y = 48; }
        doc.text(sh.title, 40, y);
        autoTable(doc, {
          startY: y + 8, head: [sh.columns.map(c => c.header)],
          body: sh.rows.map(r => sh.columns.map(c => fmt(r[c.key], c.money || (sh.title === "Summary" && String(r.k).includes("(Rs.)"))))),
          styles: { fontSize: 8, cellPadding: 4 }, headStyles: { fillColor: [17, 17, 17], textColor: [212, 175, 55] },
          alternateRowStyles: { fillColor: [247, 243, 236] }, margin: { left: 40, right: 40 },
        });
        y = ((doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY) + 28;
      }
      doc.save(`${name}.pdf`);
    } catch (e) {
      toast(`PDF export failed: ${(e as Error).message}`, "error");
    } finally { setBusy(""); }
  };

  return (
    <>
      <Btn tone="light" onClick={excel} disabled={!!busy}>{busy === "xlsx" ? <Loader2 size={16} className="animate-spin" /> : <FileSpreadsheet size={16} className="text-emerald-700" />}Excel</Btn>
      <Btn tone="light" onClick={pdf} disabled={!!busy}>{busy === "pdf" ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} className="text-red-700" />}PDF</Btn>
    </>
  );
}
