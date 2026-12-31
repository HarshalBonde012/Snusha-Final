import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Sparkles, TrendingUp, AlertTriangle, ArrowLeftRight, PackageCheck } from 'lucide-react';
import { fmtINR, fmtNum } from '../api';

const COLORS = ['#9662b8', '#b78acb', '#4c91b8', '#3e9b64', '#c58a2b', '#c95e59'];

export function OverviewTab({ data, onNavigate }: { data: any; onNavigate: (tab: string) => void }) {
  if (!data) return <div className="empty-state">Loading dashboard analytics...</div>;
  const k = data.kpis || {};
  const m = data.model_metrics || {};

  return (
    <div>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Sales Revenue</div>
          <div className="kpi-value">{fmtINR(k.total_revenue)}</div>
          <div className="kpi-note">{fmtNum(k.total_units_sold)} units sold</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Avg Gross Margin</div>
          <div className="kpi-value">{Number(k.avg_margin_pct || 0).toFixed(1)}%</div>
          <div className="kpi-note">Baseline target: 80% (0–3m)</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Stock Value Held</div>
          <div className="kpi-value">{fmtINR(k.stock_value)}</div>
          <div className="kpi-note">{fmtNum(k.stock_units)} estimated units</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">30-Day Forecast</div>
          <div className="kpi-value">{fmtINR(k.forecast_30d_revenue)}</div>
          <div className="kpi-note">{fmtNum(k.forecast_30d_units)} projected units</div>
        </div>
        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('actions')}>
          <div className="kpi-label">Aged &gt;12m (Approval Req.)</div>
          <div className="kpi-value" style={{ color: k.aged_over_12m > 0 ? '#c95e59' : '#3e9b64' }}>
            {k.aged_over_12m || 0}
          </div>
          <div className="kpi-note">
            <AlertTriangle size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Cost-to-cost / loss clearance
          </div>
        </div>
        <div className="kpi-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate('suppliers')}>
          <div className="kpi-label">Suppliers Rated</div>
          <div className="kpi-value">{(k.suppliers_continue || 0) + (k.suppliers_review || 0) + (k.suppliers_stop || 0)}</div>
          <div className="kpi-note">
            <span style={{ color: '#3e9b64', fontWeight: 600 }}>{k.suppliers_continue} Continue</span> ·{' '}
            <span style={{ color: '#c58a2b', fontWeight: 600 }}>{k.suppliers_review} Review</span> ·{' '}
            <span style={{ color: '#c95e59', fontWeight: 600 }}>{k.suppliers_stop} Stop</span>
          </div>
        </div>
      </div>

      <div className="grid-2 overview-chart-split">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Monthly Revenue &amp; Gross Profit</h3>
              <p className="card-sub">Merchandise sales excluding freight &amp; charges</p>
            </div>
            <TrendingUp size={18} color="#b78acb" />
          </div>
          <div className="overview-chart-area">
            <ResponsiveContainer>
              <ComposedChart data={data.monthly_trend || []} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical strokeDasharray="3 5" stroke="#eceae6" />
                <XAxis dataKey="month" fontSize={10.5} tickLine={false} axisLine={{ stroke: "#deddd8" }} />
                <YAxis width={54} fontSize={10.5} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
                <Tooltip formatter={(v: any) => fmtINR(v)} contentStyle={{ borderRadius: 12, border: "1px solid #e9e5eb", boxShadow: "0 8px 24px rgba(35,28,40,.10)" }} />
                <Legend iconType="plainline" wrapperStyle={{ paddingTop: 10 }} formatter={(value) => value === "Revenue volume" ? "" : value} />
                <Bar dataKey="revenue" name="Revenue volume" fill="#d7d6d2" fillOpacity={0.72} barSize={9} radius={[2, 2, 0, 0]} legendType="none" />
                <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#9662b8" strokeWidth={3} dot={false} activeDot={{ r: 5, strokeWidth: 2, fill: "#fff" }} />
                <Line type="monotone" dataKey="gross_profit" name="Gross Profit" stroke="#b9b7b1" strokeWidth={2.2} dot={false} activeDot={{ r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Liquidation Stock Value by Age Tier</h3>
              <p className="card-sub">80% base down to ≤0% after 12 months</p>
            </div>
            <button className="btn btn-sm" onClick={() => onNavigate('actions')}>Open Liquidation</button>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={data.liquidation_buckets || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eeece8" />
                <XAxis dataKey="age_bucket" fontSize={10.5} />
                <YAxis fontSize={11} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
                <Tooltip formatter={(v: any) => fmtINR(v)} />
                <Bar dataKey="stock_value" name="Stock Value" radius={[6, 6, 0, 0]}>
                  {(data.liquidation_buckets || []).map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Revenue by Store</h3>
              <p className="card-sub">Normalized from Company/Branch identifiers</p>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Store</th>
                  <th>Units Sold</th>
                  <th>Revenue</th>
                  <th>Avg Margin %</th>
                </tr>
              </thead>
              <tbody>
                {(data.store_split || []).map((s: any) => (
                  <tr key={s.store}>
                    <td><strong>{s.store}</strong></td>
                    <td>{fmtNum(s.units)}</td>
                    <td>{fmtINR(s.revenue)}</td>
                    <td><span className="badge badge-indigo">{Number(s.avg_margin || 0).toFixed(1)}%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Forecast Model &amp; Quick Actions</h3>
              <p className="card-sub">{m.model_type || 'Not trained yet'} · Version {m.model_version || '—'}</p>
            </div>
            <button className="btn btn-sm btn-primary" onClick={() => onNavigate('forecast')}>View Forecast</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div style={{ padding: 12, background: '#faf9f6', borderRadius: 8, border: '1px solid #eae8e3' }}>
              <div style={{ fontSize: 11, color: '#858680', fontWeight: 600 }}>TRANSFERS RECOMMENDED</div>
              <div style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>
                <ArrowLeftRight size={16} color="#b78acb" style={{ marginRight: 6 }} />
                {k.transfers_count || 0}
              </div>
            </div>
            <div style={{ padding: 12, background: '#faf9f6', borderRadius: 8, border: '1px solid #eae8e3' }}>
              <div style={{ fontSize: 11, color: '#858680', fontWeight: 600 }}>SUPPLIER ORDERS</div>
              <div style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>
                <PackageCheck size={16} color="#3e9b64" style={{ marginRight: 6 }} />
                {k.orders_count || 0}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 12, fontSize: 12.5, color: '#62635e' }}>
            Anchor date: <strong>{m.forecast_anchor_date || '—'}</strong> · Store-product pairs:{' '}
            <strong>{m.store_product_pairs || 0}</strong> · Holdout MAE:{' '}
            <strong>{m.metrics_lightgbm?.mae ?? '—'}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
