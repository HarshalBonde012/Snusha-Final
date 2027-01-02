import React, { useEffect, useState } from "react";
import AnimatedNumber from "./AnimatedNumber";
import TickTrailDonut from "./charts/tick-trail-donut";
import PremiumSelect from "./PremiumSelect";
import { UploadCloud, Play, CheckCircle2, RefreshCw } from "lucide-react";
import { apiGet, apiPost, apiUpload, fmtINR, fmtNum } from "../api";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import NoGapBarChart from "./charts/NoGapBarChart";

export function PipelineTab({
  onPipelineComplete,
}: {
  onPipelineComplete: () => void;
}) {
  const [status, setStatus] = useState<any>(null);
  const [mappings, setMappings] = useState<any[]>([]);
  const [running, setRunning] = useState(false);
  const [toast, setToast] = useState<{ msg: string; error?: boolean } | null>(
    null,
  );
  const [uploadType, setUploadType] = useState("sales");

  const load = async () => {
    const [st, mp] = await Promise.all([
      apiGet("/pipeline/status"),
      apiGet("/pipeline/schema-mappings"),
    ]);
    setStatus(st);
    setMappings(mp);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const handleRun = async () => {
    setRunning(true);
    setToast(null);
    try {
      await apiPost("/pipeline/run");
      await load();
      onPipelineComplete();
      setToast({ msg: "Full D0 → D4 pipeline completed successfully!" });
    } catch (e: any) {
      setToast({ msg: e.message, error: true });
    } finally {
      setRunning(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setToast(null);
    try {
      const res = await apiUpload(uploadType, file);
      setToast({
        msg: `${res.filename} uploaded (${res.rows} rows). Review mapping & re-run pipeline.`,
      });
      await load();
    } catch (err: any) {
      setToast({ msg: err.message, error: true });
    }
    e.target.value = "";
  };

  const manifests = status?.manifests || {};
  const steps = [
    {
      tag: "D0",
      title: "Raw Data Load",
      detail: `${Object.keys(manifests.d1 || {}).length} datasets`,
      done: !!manifests.d1,
    },
    {
      tag: "D1",
      title: "Schema Mapping",
      detail: `${mappings.filter((m) => m.approved).length}/${mappings.length} approved`,
      done: mappings.length > 0,
    },
    {
      tag: "D2",
      title: "Cleaned & Validated",
      detail: `${fmtNum(manifests.d2?.sales_rows)} sales rows`,
      done: !!manifests.d2,
    },
    {
      tag: "D3",
      title: "Analytics & EDA",
      detail: `${manifests.d3?.suppliers_scored || 0} suppliers scored`,
      done: !!manifests.d3,
    },
    {
      tag: "D4",
      title: "ML Forecast & Actions",
      detail: `${manifests.d4?.model_type || "Ready"}`,
      done: !!manifests.d4,
    },
  ];

  return (
    <div>
      {toast && (
        <div className={`alert-toast ${toast.error ? "alert-error" : ""}`}>
          {toast.msg}
        </div>
      )}

      <div className="pipeline-steps">
        {steps.map((s) => (
          <div key={s.tag} className={`step-card ${s.done ? "done" : ""}`}>
            <div
              className="step-tag"
              style={{ display: "flex", justifyContent: "space-between" }}
            >
              <span>{s.tag}</span>
              {s.done && <CheckCircle2 size={14} />}
            </div>
            <div style={{ fontWeight: 700, fontSize: 13.5, marginTop: 4 }}>
              {s.title}
            </div>
            <div style={{ fontSize: 12, color: "#858680", marginTop: 2 }}>
              {s.detail}
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Upload Excel File</h3>
              <p className="card-sub">
                Supports Sales, Inward, Stock, Product, Supplier &amp; Returns
              </p>
            </div>
            <UploadCloud size={18} color="#A9754C" />
          </div>
          <div className="filter-bar">
            <PremiumSelect
              className="select"
              value={uploadType}
              onChange={(e) => setUploadType(e.target.value)}
            >
              <option value="sales">Sales (sales.xlsx)</option>
              <option value="inward">Inward (inward.xlsx)</option>
              <option value="stock">Stock (stock.xlsx)</option>
              <option value="product">Product Master (product.xlsx)</option>
              <option value="supplier">Supplier Master (supplier.xlsx)</option>
              <option value="supplier_returns">Supplier Returns</option>
            </PremiumSelect>
            <label className="btn btn-primary" style={{ cursor: "pointer" }}>
              <UploadCloud size={14} /> Choose Excel (.xlsx)
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleUpload}
                style={{ display: "none" }}
              />
            </label>
          </div>
          <p style={{ fontSize: 12.5, color: "#858680", margin: 0 }}>
            No separate Stock file? SNUSHA automatically estimates stock as
            Inward − Sales + Returns, adjusted for transfers and freight
            charges.
          </p>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Run Full D0 → D4 Pipeline</h3>
              <p className="card-sub">
                Rebuilds Parquet snapshots, stock valuation, scorecards,
                forecasts &amp; actions
              </p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              className="btn btn-primary"
              onClick={handleRun}
              disabled={running}
            >
              {running ? <RefreshCw size={14} /> : <Play size={14} />}
              {running ? "Running Pipeline..." : "Run Pipeline Now"}
            </button>
            <button className="btn" onClick={load}>
              Refresh Status
            </button>
          </div>
          {status?.runs?.[0] && (
            <div style={{ marginTop: 12, fontSize: 12.5, color: "#62635e" }}>
              Latest run #{status.runs[0].id}:{" "}
              <span className="badge badge-green">{status.runs[0].status}</span>{" "}
              {status.runs[0].finished_at &&
                `at ${new Date(status.runs[0].finished_at).toLocaleString()}`}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">D1 Schema Mappings</h3>
            <p className="card-sub">
              Canonical column mappings inferred from uploaded Excel sheets
            </p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Dataset</th>
                <th>Mapped Fields</th>
                <th>Unmapped Raw Columns</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {mappings.map((m) => (
                <tr key={m.dataset_name}>
                  <td>
                    <strong>{m.dataset_name}</strong>
                  </td>
                  <td>
                    {Object.values(m.mapping || {}).filter(Boolean).length} /{" "}
                    {Object.keys(m.mapping || {}).length}
                  </td>
                  <td title={(m.unmapped_columns || []).join(", ")}>
                    {(m.unmapped_columns || []).length} columns
                  </td>
                  <td>
                    <span
                      className={`badge ${m.approved ? "badge-green" : "badge-amber"}`}
                    >
                      {m.approved ? "Approved" : "Needs Review"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function SalesTab() {
  const [data, setData] = useState<any>({
    rows: [],
    stores: [],
    categories: [],
  });
  const [storeFilter, setStoreFilter] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const q = new URLSearchParams({ limit: "150" });
    if (storeFilter) q.set("store", storeFilter);
    if (category) q.set("category", category);
    if (search) q.set("search", search);
    apiGet(`/sales?${q.toString()}`)
      .then(setData)
      .catch(() => {});
  }, [storeFilter, category, search]);

type SalesCategoryChartRow = {
  category: string;
  revenue: number;
  units: number;
};

const salesRows = (data.rows ?? []) as Array<{
  category?: string;
  revenue?: number | string;
  qty?: number | string;
}>;

const salesCategoryMap: Record<string, SalesCategoryChartRow> = {};

salesRows.forEach((row) => {
  const key = row.category || "Uncategorised";

  if (!salesCategoryMap[key]) {
    salesCategoryMap[key] = {
      category: key,
      revenue: 0,
      units: 0,
    };
  }

  salesCategoryMap[key].revenue += Number(row.revenue || 0);
  salesCategoryMap[key].units += Number(row.qty || 0);
});

const salesChartData: SalesCategoryChartRow[] = Object.values(
  salesCategoryMap,
)
  .sort((a, b) => b.revenue - a.revenue)
  .slice(0, 6);

  return (
    <div className="data-page data-page-sales">
      <div
        className="grid-2 data-viz-grid sales-category-analytics"
        style={{ marginBottom: 18 }}
      >
        <div className="card data-viz-card sales-category-card">
          <div className="card-header">
            <div>
              <span className="sales-chart-eyebrow">SALES PERFORMANCE</span>
              <h3 className="card-title">Revenue by Category</h3>
              <p className="card-sub">
                Top merchandise categories ranked by sales revenue
              </p>
            </div>
            <span className="sales-chart-tag copper">₹ REVENUE</span>
          </div>
          <div className="sales-category-chart">
            <NoGapBarChart
              data={salesChartData}
              xDataKey="category"
              dataKey="revenue"
              gradientId="salesRevenueNoGap"
              margin={{ top: 8, right: 8, bottom: 40, left: 8 }}
            />
          </div>
          <div className="sales-chart-foot">
            <span>
              <i className="sales-foot-dot copper-dot" /> Revenue contribution
              by category
            </span>
            <strong>{salesChartData.length} categories</strong>
          </div>
        </div>
        <div className="card data-viz-card sales-category-card">
          <div className="card-header">
            <div>
              <span className="sales-chart-eyebrow">PRODUCT MIX</span>
              <h3 className="card-title">Units Sold by Category</h3>
              <p className="card-sub">Share of quantity across sales records</p>
            </div>
            <span className="sales-chart-tag copper">▦ UNITS</span>
          </div>
          <div className="sales-units-chart">
            <TickTrailDonut
              size={224}
              centerLabel="TOTAL UNITS"
              data={salesChartData.map((row: any, i: number) => ({
                label: row.category,
                value: Number(row.units || 0),
                color: [
                  "#75452F",
                  "#A65F3B",
                  "#C77B4A",
                  "#D99A62",
                  "#E8B982",
                  "#F0D6B8",
                ][i % 6],
              }))}
              valueFormatter={fmtNum}
            />
          </div>
          <div className="sales-chart-foot">
            <span>
              <i className="sales-foot-dot copper-dot" /> Quantity distribution
            </span>
            <strong>{salesChartData.length} categories</strong>
          </div>
        </div>
      </div>
      <div className="card sales-ledger-card">
        <div className="card-header sales-ledger-header">
          <div>
            <div>
              <span className="sales-chart-eyebrow">TRANSACTION DETAILS</span>
              <h3 className="card-title">Sales Ledger</h3>
            </div>
            <p className="card-sub">
              {fmtNum(data.total_rows)} records · Revenue{" "}
              {fmtINR(data.summary?.total_revenue)} · Qty{" "}
              {fmtNum(data.summary?.total_qty)} · Avg Margin{" "}
              {data.summary?.avg_margin_pct || 0}%
            </p>
          </div>
          <span className="sales-ledger-count">
            {fmtNum(data.total_rows)} TRANSACTIONS
          </span>
        </div>
        <div className="sales-ledger-filters">
          <div className="filter-bar">
            <input
              className="input"
              placeholder="Search product, supplier, bill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <PremiumSelect
              className="select"
              value={storeFilter}
              onChange={(e) => setStoreFilter(e.target.value)}
            >
              <option value="">All Stores</option>
              {(data.stores || []).map((s: string) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </PremiumSelect>
            <PremiumSelect
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {(data.categories || []).map((c: string) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </PremiumSelect>
          </div>
          <span className="sales-ledger-filter-note">
            Filter records by product, store or category
          </span>
        </div>
        <div className="table-wrap sales-ledger-table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Store</th>
                <th>Bill No</th>
                <th>Product</th>
                <th>Category</th>
                <th>Supplier</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Cost</th>
                <th>Margin %</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {(data.rows || []).map((r: any, i: number) => (
                <tr key={i}>
                  <td>{r.date}</td>
                  <td>
                    <span className="badge badge-slate">{r.store}</span>
                  </td>
                  <td>{r.bill_no}</td>
                  <td title={r.product}>{r.product}</td>
                  <td>{r.category}</td>
                  <td title={r.supplier}>{r.supplier}</td>
                  <td>{fmtNum(r.qty)}</td>
                  <td>{fmtINR(r.effective_selling_price)}</td>
                  <td>{fmtINR(r.unit_cost)}</td>
                  <td>
                    <span
                      className={`badge ${r.gross_margin_pct >= 50 ? "badge-green" : r.gross_margin_pct >= 20 ? "badge-amber" : "badge-red"}`}
                    >
                      {Number(r.gross_margin_pct || 0).toFixed(1)}%
                    </span>
                  </td>
                  <td>
                    <strong>{fmtINR(r.revenue)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function InwardPaymentsTab() {
  const [subTab, setSubTab] = useState<"payments" | "inward">("payments");
  const [payData, setPayData] = useState<any>({ rows: [], summary: {} });
  const [iwData, setIwData] = useState<any>({ rows: [] });
  const [search, setSearch] = useState("");
  const [onlyTransfers, setOnlyTransfers] = useState(false);
  const paymentRows = Array.isArray(payData.rows) ? payData.rows : [];
  const paidCount = Number(
    payData.summary?.paid_count ??
      paymentRows.filter(
        (row: any) => String(row.payment_status || "").toLowerCase() === "paid",
      ).length,
  );
  const unpaidCount = Number(
    payData.summary?.unpaid_count ??
      paymentRows.filter(
        (row: any) =>
          String(row.payment_status || "").toLowerCase() === "unpaid",
      ).length,
  );
  const partialPaidCount = Number(
    payData.summary?.partial_paid_count ??
      paymentRows.filter(
        (row: any) =>
          String(row.payment_status || "").toLowerCase() === "partial paid",
      ).length,
  );

  const loadPayments = () => {
    const q = new URLSearchParams({ limit: "150" });
    if (search) q.set("search", search);
    apiGet(`/payments?${q.toString()}`)
      .then(setPayData)
      .catch(() => {});
  };

  const loadInward = () => {
    const q = new URLSearchParams({ limit: "150" });
    if (search) q.set("search", search);
    if (onlyTransfers) q.set("only_transfers", "true");
    apiGet(`/inward?${q.toString()}`)
      .then(setIwData)
      .catch(() => {});
  };

  useEffect(() => {
    if (subTab === "payments") loadPayments();
    else loadInward();
  }, [subTab, search, onlyTransfers]);

  const markStatus = async (
    inward_no: string,
    supplier_name: string,
    status: string,
  ) => {
    const normalizedStatus = String(status || "Unknown").trim();
    if (
      !["Unknown", "Paid", "Unpaid", "Partial Paid"].includes(normalizedStatus)
    ) {
      throw new Error("Invalid payment status selected.");
    }

    // Update the visible row immediately, then persist the exact selected value.
    const previous = payData;
    const updateRows = (current: any) => {
      const rows = (current.rows || []).map((row: any) =>
        row.inward_no === inward_no
          ? { ...row, payment_status: normalizedStatus }
          : row,
      );
      const summary = { ...(current.summary || {}) };
      summary.paid_count = rows.filter(
        (row: any) =>
          String(row.payment_status || "")
            .trim()
            .toLowerCase() === "paid",
      ).length;
      summary.unpaid_count = rows.filter(
        (row: any) =>
          String(row.payment_status || "")
            .trim()
            .toLowerCase() === "unpaid",
      ).length;
      summary.partial_paid_count = rows.filter(
        (row: any) =>
          String(row.payment_status || "")
            .trim()
            .toLowerCase() === "partial paid",
      ).length;
      return { ...current, rows, summary };
    };
    setPayData(updateRows);

    try {
      await apiPost("/payments/status", {
        inward_no,
        supplier_name,
        status: normalizedStatus,
        paid_date:
          normalizedStatus === "Paid"
            ? new Date().toISOString().slice(0, 10)
            : null,
      });
      await loadPayments();
    } catch (error) {
      setPayData(previous);
      console.error("Failed to save payment status:", error);
      window.alert(
        "Payment status could not be saved. Please restart the backend and try again.",
      );
    }
  };

  return (
    <div className="data-page data-page-inward">
      <div className="tabs">
        <button
          className={`tab-btn ${subTab === "payments" ? "active" : ""}`}
          onClick={() => setSubTab("payments")}
        >
          Payment Schedules (Est. Due Dates)
        </button>
        <button
          className={`tab-btn ${subTab === "inward" ? "active" : ""}`}
          onClick={() => setSubTab("inward")}
        >
          Inward Ledger ({iwData.transfer_count || 0} transfers ·{" "}
          {iwData.charge_count || 0} charges)
        </button>
      </div>

      {subTab === "payments" && (
        <div className="grid-2" style={{ marginBottom: 16 }}>
          <div className="card data-viz-card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Payment Status Mix</h3>
                <p className="card-sub">
                  Paid vs unpaid bills from payment data
                </p>
              </div>
            </div>
            <div style={{ height: 205 }}>
              {Number(paidCount || 0) + Number(unpaidCount || 0) > 0 ? (
                <TickTrailDonut
                  size={190}
                  centerLabel="BILLS"
                  data={[
                    {
                      label: "Paid",
                      value: Number(paidCount || 0),
                      color: "#6F8D68",
                    },
                    {
                      label: "Unpaid",
                      value: Number(unpaidCount || 0),
                      color: "#B85E50",
                    },
                  ]}
                />
              ) : (
                <div
                  style={{
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "20px",
                    textAlign: "center",
                    color: "#897B6F",
                    fontSize: 13,
                    fontWeight: 500,
                  }}
                >
                  There is no data available for this category.
                </div>
              )}
            </div>
          </div>
          <div className="card data-viz-card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Upcoming & Overdue Payments</h3>
                <p className="card-sub">
                  Amount distribution from payment summary
                </p>
              </div>
            </div>
            <div style={{ height: 205 }}>
              <NoGapBarChart
                data={[
                  {
                    type: "Overdue",
                    amount: Number(payData.summary?.overdue_amount || 0),
                  },
                  {
                    type: "Due ≤30d",
                    amount: Number(payData.summary?.due_30_amount || 0),
                  },
                ]}
                xDataKey="type"
                dataKey="amount"
                gradientId="paymentDueNoGap"
                margin={{ top: 8, right: 8, bottom: 40, left: 8 }}
              />
            </div>
          </div>
        </div>
      )}
      {subTab === "inward" && (
        <div
          className="card data-viz-card inward-cost-card"
          style={{ marginBottom: 16 }}
        >
          <div className="card-header">
            <div>
              <h3 className="card-title">Inward Cost by Store</h3>
              <p className="card-sub">Current inward ledger records only</p>
            </div>
          </div>
          <div style={{ height: 205 }}>
            <NoGapBarChart
              data={
                Object.values(
                  (iwData.rows || []).reduce((a: any, r: any) => {
                    const k = r.store || "Unknown";
                    a[k] = a[k] || { store: k, total: 0 };
                    a[k].total += Number(r.total_cost || 0);
                    return a;
                  }, {}),
                ) as any[]
              }
              xDataKey="store"
              dataKey="total"
              gradientId="inwardCostNoGap"
              margin={{ top: 8, right: 8, bottom: 40, left: 8 }}
            />
          </div>
        </div>
      )}

      {subTab === "payments" && (
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                Estimated Supplier Payment Schedules
              </h3>
              <p className="card-sub">
                Due date = Inward Date + Credit Days · Paid/Unpaid is manual ·
                Performance never delays a due payment
              </p>
            </div>
          </div>
          <div className="kpi-grid" style={{ marginBottom: 14 }}>
            <div className="kpi-card">
              <div className="kpi-label">Total Inward Bills</div>
              <div className="kpi-value">
                <AnimatedNumber
                  value={payData.summary?.total_bills}
                  format={fmtNum}
                />
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Overdue (Estimated)</div>
              <div className="kpi-value" style={{ color: "#98634F" }}>
                <AnimatedNumber
                  value={payData.summary?.overdue_amount}
                  format={fmtINR}
                />
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Due ≤ 30 Days</div>
              <div className="kpi-value" style={{ color: "#956B3D" }}>
                <AnimatedNumber
                  value={payData.summary?.due_30_amount}
                  format={fmtINR}
                />
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Marked Paid / Unpaid</div>
              <div className="kpi-value">
                <AnimatedNumber value={paidCount} /> /{" "}
                <AnimatedNumber value={unpaidCount} />
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Marked Partial Paid</div>
              <div className="kpi-value">
                <AnimatedNumber value={partialPaidCount} />
              </div>
            </div>
          </div>
          <div className="filter-bar">
            <input
              className="input"
              placeholder="Search supplier or inward no..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Inward No</th>
                  <th>Supplier</th>
                  <th>City</th>
                  <th>Inward Date</th>
                  <th>Credit Days</th>
                  <th>Est. Due Date</th>
                  <th>Amount Due</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Payment Status</th>
                </tr>
              </thead>
              <tbody>
                {(payData.rows || []).map((r: any, i: number) => (
                  <tr key={i}>
                    <td>{r.inward_no}</td>
                    <td title={r.supplier}>
                      <strong>{r.supplier}</strong>
                    </td>
                    <td>{r.supplier_city}</td>
                    <td>{r.inward_date}</td>
                    <td>{r.credit_days}d</td>
                    <td>{r.estimated_due_date}</td>
                    <td>{fmtINR(r.amount_due)}</td>
                    <td>{r.supplier_score}</td>
                    <td>
                      <span
                        className={`badge payment-status-badge payment-status-${String(
                          r.payment_status || "unknown",
                        )
                          .toLowerCase()
                          .replace(/ /g, "-")}`}
                      >
                        {r.payment_status || "Unknown"}
                      </span>
                    </td>
                    <td>
                      <select
                        className={`select inward-payment-status-select payment-status-select payment-status-select-${String(
                          r.payment_status || "unknown",
                        )
                          .toLowerCase()
                          .replace(/ /g, "-")}`}
                        aria-label={`Payment status for ${r.inward_no}`}
                        value={r.payment_status || "Unknown"}
                        onChange={(e) =>
                          markStatus(r.inward_no, r.supplier, e.target.value)
                        }
                      >
                        <option value="Unknown">Unknown</option>
                        <option value="Paid">Paid</option>
                        <option value="Unpaid">Unpaid</option>
                        <option value="Partial Paid">Partial Paid</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === "inward" && (
        <div className="card">
          <div className="filter-bar">
            <input
              className="input"
              placeholder="Search inward no, supplier, product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <label
              className={`transfer-filter-toggle ${onlyTransfers ? "is-active" : ""}`}
            >
              <input
                type="checkbox"
                checked={onlyTransfers}
                onChange={(e) => setOnlyTransfers(e.target.checked)}
              />
              <span className="transfer-filter-check" aria-hidden="true" />
              <span className="transfer-filter-label">
                Show inter-store transfers only
              </span>
            </label>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Store</th>
                  <th>Inward No</th>
                  <th>Supplier</th>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Unit Cost</th>
                  <th>Total Cost</th>
                  <th>Flags</th>
                </tr>
              </thead>
              <tbody>
                {(iwData.rows || []).map((r: any, i: number) => (
                  <tr key={i}>
                    <td>{r.inward_date}</td>
                    <td>{r.store}</td>
                    <td>{r.inward_no}</td>
                    <td title={r.supplier}>{r.supplier}</td>
                    <td title={r.product}>{r.product}</td>
                    <td>{fmtNum(r.qty)}</td>
                    <td>{fmtINR(r.unit_cost)}</td>
                    <td>{fmtINR(r.total_cost)}</td>
                    <td>
                      {r.is_transfer && (
                        <span className="badge badge-copper">Transfer</span>
                      )}
                      {r.is_charge && (
                        <span className="badge badge-amber">Charge</span>
                      )}
                      {!r.is_transfer && !r.is_charge && (
                        <span className="badge badge-green">Merch</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function StockTab() {
  const [data, setData] = useState<any>({
    rows: [],
    by_store: [],
    stores: [],
    categories: [],
  });
  const [storeFilter, setStoreFilter] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const q = new URLSearchParams({ limit: "200" });
    if (storeFilter) q.set("store", storeFilter);
    if (search) q.set("search", search);
    apiGet(`/stock?${q.toString()}`)
      .then(setData)
      .catch(() => {});
  }, [storeFilter, search]);

  return (
    <div className="data-page data-page-stock">
      <div
        className="grid-2 data-viz-grid stock-analytics-grid"
        style={{ marginBottom: 16 }}
      >
        <div className="card data-viz-card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Stock Value by Store</h3>
              <p className="card-sub">Valuation from stock data only</p>
            </div>
          </div>
          <div style={{ height: 205 }}>
            <NoGapBarChart
              data={data.by_store || []}
              xDataKey="store"
              dataKey="stock_value"
              gradientId="stockValueNoGap"
              margin={{ top: 8, right: 8, bottom: 40, left: 8 }}
            />
          </div>
        </div>
        <div className="card data-viz-card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Stock Age Profile</h3>
              <p className="card-sub">Units grouped by ageing bands</p>
            </div>
          </div>
          <div style={{ height: 205 }}>
            <TickTrailDonut
              size={190}
              centerLabel="STOCK UNITS"
              data={
                Object.values(
                  (data.rows || []).reduce((a: any, r: any) => {
                    const n = Number(r.stock_age_months || 0);
                    const k =
                      n <= 3
                        ? "0–3 months"
                        : n <= 6
                          ? "4–6 months"
                          : n <= 12
                            ? "7–12 months"
                            : ">12 months";
                    a[k] = a[k] || {
                      label: k,
                      value: 0,
                      color: (
                        {
                          "0–3 months": "#75452F",
                          "4–6 months": "#A65F3B",
                          "7–12 months": "#D99A62",
                          ">12 months": "#E8B982",
                        } as any
                      )[k],
                    };
                    a[k].value += Number(r.stock_on_hand || 0);
                    return a;
                  }, {}),
                ) as any[]
              }
              valueFormatter={fmtNum}
            />
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Stock Units</div>
          <div className="kpi-value">
            <AnimatedNumber value={data.total_units} format={fmtNum} />
          </div>
          <div className="kpi-note">Inward − Sales + Returns</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Stock Value</div>
          <div className="kpi-value">
            <AnimatedNumber value={data.total_value} format={fmtINR} />
          </div>
          <div className="kpi-note">Units × Unit Cost</div>
        </div>
        {(data.by_store || []).map((b: any) => (
          <div className="kpi-card" key={b.store}>
            <div className="kpi-label">{b.store}</div>
            <div className="kpi-value">
              <AnimatedNumber value={b.stock_value} format={fmtINR} />
            </div>
            <div className="kpi-note">
              {fmtNum(b.units)} units · {b.skus} product lines
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="filter-bar">
          <input
            className="input"
            placeholder="Search product or supplier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <PremiumSelect
            className="select"
            value={storeFilter}
            onChange={(e) => setStoreFilter(e.target.value)}
          >
            <option value="">All Stores</option>
            {(data.stores || []).map((s: string) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </PremiumSelect>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Store</th>
                <th>Product</th>
                <th>Category</th>
                <th>Stock On Hand</th>
                <th>Unit Cost</th>
                <th>Stock Value</th>
                <th>Age (mo)</th>
                <th>Target Margin</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {(data.rows || []).map((r: any, i: number) => (
                <tr key={i}>
                  <td>
                    <span className="badge badge-slate">{r.store}</span>
                  </td>
                  <td title={r.product}>
                    <strong>{r.product}</strong>
                  </td>
                  <td>{r.category}</td>
                  <td>{fmtNum(r.stock_on_hand)}</td>
                  <td>{fmtINR(r.unit_cost)}</td>
                  <td>
                    <strong>{fmtINR(r.stock_value)}</strong>
                  </td>
                  <td>{r.stock_age_months}m</td>
                  <td>
                    <span
                      className={`badge ${r.target_margin_pct <= 0 ? "badge-red" : r.target_margin_pct <= 30 ? "badge-amber" : "badge-green"}`}
                    >
                      {r.target_margin_pct}%
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-copper">{r.stock_source}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
