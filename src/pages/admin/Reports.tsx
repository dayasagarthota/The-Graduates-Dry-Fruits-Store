import React, { useState } from "react";
import { Download, FileSpreadsheet, FileText, Calendar, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface ReportDataRow {
  col1: string;
  col2: string;
  col3: number;
  col4: number;
  col5: string;
}

export const Reports: React.FC = () => {
  const [reportType, setReportType] = useState<"Sales" | "Inventory" | "Customer">("Sales");
  const [timeframe, setTimeframe] = useState<"Daily" | "Weekly" | "Monthly" | "Custom">("Monthly");
  const [startDate, setStartDate] = useState("2026-07-01");
  const [endDate, setEndDate] = useState("2026-07-31");
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportRows, setReportRows] = useState<ReportDataRow[]>([]);

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    
    // Simulate Spring Boot DB calculations
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsGenerating(false);

    let sampleRows: ReportDataRow[] = [];
    if (reportType === "Sales") {
      sampleRows = [
        { col1: "ORD-948123", col2: "Daya Sagar", col3: 2, col4: 620, col5: "UPI" },
        { col1: "ORD-204194", col2: "Ganesh Bhaviri", col3: 2, col4: 413, col5: "COD" },
        { col1: "ORD-305819", col2: "Venkata R.", col3: 1, col5: "Razorpay (Card)", col4: 220 },
      ];
    } else if (reportType === "Inventory") {
      sampleRows = [
        { col1: "PROD-101", col2: "Premium Almonds (Badam)", col3: 50, col4: 200, col5: "Active" },
        { col1: "PROD-102", col2: "Premium Cashews (Kaju)", col3: 8, col4: 420, col5: "Active (Low Stock)" },
      ];
    } else {
      sampleRows = [
        { col1: "CUST-01", col2: "Daya Sagar", col3: 4, col4: 2450, col5: "Active" },
        { col1: "CUST-02", col2: "Ramesh Kumar", col3: 1, col4: 413, col5: "Active" },
      ];
    }

    setReportRows(sampleRows);
    toast.success(`${reportType} report generated successfully!`);
  };

  const handleExport = (format: "CSV" | "Excel" | "PDF") => {
    if (reportRows.length === 0) {
      toast.warning("Please generate a report first");
      return;
    }
    toast.success(`Exporting ${reportType} report as ${format} files...`);
  };

  return (
    <div className="space-y-6 font-body">
      
      {/* Page Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-800">Reports Engine</h1>
        <p className="text-xs text-slate-400">Generate, compile, and download files for inventory and sales audits</p>
      </div>

      {/* Report Generation controls Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm font-body">
        <form onSubmit={handleGenerateReport} className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs items-end">
          
          {/* Report Type */}
          <div className="space-y-1.5">
            <Label htmlFor="rep-type" className="text-xs font-semibold text-slate-600">Report Scope</Label>
            <select
              id="rep-type"
              value={reportType}
              onChange={(e) => setReportType(e.target.value as "Sales" | "Inventory" | "Customer")}
              className="w-full h-10 px-3 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-emerald-600 font-semibold"
            >
              <option value="Sales">Sales & Revenue Audit</option>
              <option value="Inventory">Inventory stock status</option>
              <option value="Customer">Customer spendings report</option>
            </select>
          </div>

          {/* Timeframe */}
          <div className="space-y-1.5">
            <Label htmlFor="rep-time" className="text-xs font-semibold text-slate-600">Range Interval</Label>
            <select
              id="rep-time"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as typeof timeframe)}
              className="w-full h-10 px-3 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-emerald-600 font-semibold"
            >
              <option value="Daily">Daily stats</option>
              <option value="Weekly">Weekly stats</option>
              <option value="Monthly">Monthly stats</option>
              <option value="Custom">Custom Date Range</option>
            </select>
          </div>

          {/* Start Date */}
          <div className="space-y-1.5">
            <Label htmlFor="rep-start" className="text-xs font-semibold text-slate-600">Start Date</Label>
            <Input
              id="rep-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg text-xs"
              disabled={timeframe !== "Custom"}
            />
          </div>

          {/* End Date / Submit */}
          <div className="space-y-1.5">
            <Label htmlFor="rep-end" className="text-xs font-semibold text-slate-600">End Date</Label>
            <div className="flex gap-2">
              <Input
                id="rep-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg text-xs flex-1"
                disabled={timeframe !== "Custom"}
              />
              <Button
                type="submit"
                disabled={isGenerating}
                className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg h-10 text-xs px-4"
              >
                {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Compile"}
              </Button>
            </div>
          </div>

        </form>
      </div>

      {/* Generated Report Output Sheet */}
      {reportRows.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden font-body animate-fade-in space-y-4 p-5">
          <div className="flex justify-between items-center border-b pb-3 flex-wrap gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-800">
                Compiled {reportType} Report ({timeframe})
              </h3>
              <p className="text-[10px] text-slate-400">
                Period: {timeframe === "Custom" ? `${startDate} to ${endDate}` : `${timeframe} interval logs`}
              </p>
            </div>
            
            {/* Export buttons */}
            <div className="flex gap-1.5">
              <Button
                onClick={() => handleExport("CSV")}
                variant="outline"
                className="h-8 border-slate-200 text-[10px] rounded-lg flex items-center gap-1 font-bold text-slate-600"
              >
                <Download size={12} /> CSV
              </Button>
              <Button
                onClick={() => handleExport("Excel")}
                variant="outline"
                className="h-8 border-slate-200 text-[10px] rounded-lg flex items-center gap-1 font-bold text-slate-600"
              >
                <FileSpreadsheet size={12} /> Excel
              </Button>
              <Button
                onClick={() => handleExport("PDF")}
                variant="outline"
                className="h-8 border-slate-200 text-[10px] rounded-lg flex items-center gap-1 font-bold text-slate-600"
              >
                <FileText size={12} /> PDF
              </Button>
            </div>
          </div>

          {/* Table display */}
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b bg-slate-50 text-slate-500 font-bold">
                  <th className="p-3">
                    {reportType === "Sales" && "Order ID"}
                    {reportType === "Inventory" && "Product ID"}
                    {reportType === "Customer" && "Customer ID"}
                  </th>
                  <th className="p-3">Name / Label</th>
                  <th className="p-3">
                    {reportType === "Sales" && "Quantity"}
                    {reportType === "Inventory" && "Stock Count"}
                    {reportType === "Customer" && "Total Orders"}
                  </th>
                  <th className="p-3">
                    {reportType === "Sales" && "Amount Paid"}
                    {reportType === "Inventory" && "Price (₹)"}
                    {reportType === "Customer" && "Spent Amount (₹)"}
                  </th>
                  <th className="p-3">Status / Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y text-slate-600">
                {reportRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="p-3 font-mono font-bold text-emerald-700">{row.col1}</td>
                    <td className="p-3 font-semibold">{row.col2}</td>
                    <td className="p-3 font-bold text-slate-800">{row.col3}</td>
                    <td className="p-3 font-bold text-slate-900">₹{row.col4}</td>
                    <td className="p-3 font-semibold">{row.col5}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

    </div>
  );
};
export default Reports;
