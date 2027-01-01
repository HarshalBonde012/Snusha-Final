import React from 'react';
import { LineChart as ParticleLineChart } from './charts/line-chart';
import { ParticleLine } from './charts/particle-line';
import { XAxis as ParticleXAxis } from './charts/x-axis';
import { ChartTooltip as ParticleChartTooltip } from './charts/tooltip';
import AnimatedNumber from './AnimatedNumber';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Cell,
  Legend,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Sparkles, TrendingUp, AlertTriangle, ArrowLeftRight, PackageCheck, IndianRupee, Percent, Boxes, CalendarClock, ShieldAlert, UsersRound, ArrowUpRight } from 'lucide-react';
import { fmtINR, fmtNum } from '../api';

const COLORS = ['#75452F', '#A65F3B', '#C77B4A', '#D99A62', '#E8B982', '#B87955'];
const REVENUE_PARTICLE_COLORS = ['#75452F', '#A65F3B', '#C77B4A', '#D99A62'];
const PROFIT_PARTICLE_COLORS = ['#8A7768', '#B9A18A', '#D7C4B0', '#E9DCCB'];

export function OverviewTab({ data, onNavigate }: { data: any; onNavigate: (tab: string) => void }) {
  if (!data) return <div className="empty-state">Loading dashboard analytics...</div>;
  const k = data.kpis || {};
  const m = data.model_metrics || {};

  return (
    <div className="overview-page">
      <div className="kpi-grid overview-kpi-grid">
        <div className="kpi-card overview-kpi revenue-kpi">
          <div className="overview-kpi-top"><span className="kpi-label">Total Sales Revenue</span><span className="overview-kpi-icon"><IndianRupee size={17} /></span></div>
          <div className="kpi-value"><AnimatedNumber value={k.total_revenue} format={fmtINR} /></div>
          <div className="kpi-note"><AnimatedNumber value={k.total_units_sold} format={fmtNum} /> units sold</div>
          <div className="overview-kpi-foot"><span>Sales performance</span><ArrowUpRight size={14} /></div>
        </div>
        <div className="kpi-card overview-kpi margin-kpi">
          <div className="overview-kpi-top"><span className="kpi-label">Avg Gross Margin</span><span className="overview-kpi-icon"><Percent size={17} /></span></div>
          <div className="kpi-value"><AnimatedNumber value={k.avg_margin_pct} decimals={1} suffix="%" /></div>
          <div className="kpi-note">Baseline target: 80% (0–3m)</div>
          <div className="overview-kpi-foot"><span>Margin overview</span><ArrowUpRight size={14} /></div>
        </div>
        <div className="kpi-card overview-kpi stock-kpi">
          <div className="overview-kpi-top"><span className="kpi-label">Stock Value Held</span><span className="overview-kpi-icon"><Boxes size={17} /></span></div>
          <div className="kpi-value"><AnimatedNumber value={k.stock_value} format={fmtINR} /></div>
          <div className="kpi-note"><AnimatedNumber value={k.stock_units} format={fmtNum} /> estimated units</div>
          <div className="overview-kpi-foot"><span>Inventory valuation</span><ArrowUpRight size={14} /></div>
        </div>
        <div className="kpi-card overview-kpi forecast-kpi">
          <div className="overview-kpi-top"><span className="kpi-label">30-Day Forecast</span><span className="overview-kpi-icon"><CalendarClock size={17} /></span></div>
          <div className="kpi-value"><AnimatedNumber value={k.forecast_30d_revenue} format={fmtINR} /></div>
          <div className="kpi-note"><AnimatedNumber value={k.forecast_30d_units} format={fmtNum} /> projected units</div>
          <div className="overview-kpi-foot"><span>Projected outlook</span><ArrowUpRight size={14} /></div>
        </div>
        <div className="kpi-card overview-kpi aged-kpi" style={{ cursor: 'pointer' }} onClick={() => onNavigate('actions')}>
          <div className="overview-kpi-top"><span className="kpi-label">Aged &gt;12m · Approval Req.</span><span className="overview-kpi-icon"><ShieldAlert size={17} /></span></div>
          <div className="kpi-value" style={{ color: k.aged_over_12m > 0 ? '#c95e59' : '#8A7658' }}><AnimatedNumber value={k.aged_over_12m || 0} /></div>
          <div className="kpi-note"><AlertTriangle size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />Cost-to-cost / loss clearance</div>
          <div className="overview-kpi-foot"><span>Review aged inventory</span><ArrowUpRight size={14} /></div>
        </div>
        <div className="kpi-card overview-kpi suppliers-kpi" style={{ cursor: 'pointer' }} onClick={() => onNavigate('suppliers')}>
          <div className="overview-kpi-top"><span className="kpi-label">Suppliers Rated</span><span className="overview-kpi-icon"><UsersRound size={17} /></span></div>
          <div className="kpi-value"><AnimatedNumber value={(k.suppliers_continue || 0) + (k.suppliers_review || 0) + (k.suppliers_stop || 0)} /></div>
          <div className="kpi-note supplier-breakdown">
            <span>{k.suppliers_continue || 0} Continue</span><i>·</i><span>{k.suppliers_review || 0} Review</span><i>·</i><span>{k.suppliers_stop || 0} Stop</span>
          </div>
          <div className="overview-kpi-foot"><span>Supplier assessment</span><ArrowUpRight size={14} /></div>
        </div>
      </div>

      <div className="grid-2 overview-chart-split">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Monthly Revenue &amp; Gross Profit</h3>
              <p className="card-sub">Merchandise sales excluding freight &amp; charges</p>
            </div>
            <div className="overview-chart-head-meta"><span className="overview-chart-status"><span /> LIVE DATA</span><span className="overview-chart-head-icon"><TrendingUp size={17} /></span></div>
          </div>
          <div className="overview-chart-area">
            <ParticleLineChart data={data.monthly_trend || []} margin={{ top: 28, right: 24, bottom: 36, left: 24 }} height={300} className="overview-particle-line-chart">
              <ParticleLine dataKey="gross_profit" colors={PROFIT_PARTICLE_COLORS} density={2.2} effect="assemble" spread={92} stroke="#A98C73" strokeWidth={2} />
              <ParticleLine dataKey="revenue" colors={REVENUE_PARTICLE_COLORS} density={2.8} effect="assemble" spread={110} stroke="#A65F3B" strokeWidth={2.8} />
              <ParticleXAxis />
              <ParticleChartTooltip names={{ revenue: "Revenue", gross_profit: "Gross Profit" }} formatValue={(value) => fmtINR(value)} />
            </ParticleLineChart>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Liquidation Stock Value by Age Tier</h3>
              <p className="card-sub">Age-based recovery value · 80% base down to ≤0% after 12 months</p>
            </div>
            <div className="overview-liquidation-head-actions"><span className="overview-chart-status risk"><span /> AGE ANALYSIS</span><button className="btn btn-sm" onClick={() => onNavigate('actions')}>Open Liquidation <ArrowUpRight size={13} /></button></div>
          </div>
          <div className="liquidation-chart-area">
            <ResponsiveContainer key={JSON.stringify(data.liquidation_buckets || [])}>
              <BarChart
                key={JSON.stringify(data.liquidation_buckets || [])}
                data={data.liquidation_buckets || []}
                layout="vertical"
                margin={{ top: 10, right: 54, left: 4, bottom: 8 }}
                barCategoryGap="28%"
               barGap={0}>
                <defs>
                  <linearGradient id="snushaLiquidationGradient1" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#75452F" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#E8B982" stopOpacity={0.9} />
                  </linearGradient>
                  <linearGradient id="snushaLiquidationGradient2" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#A65F3B" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#D99A62" stopOpacity={0.9} />
                  </linearGradient>
                  <linearGradient id="snushaLiquidationGradient3" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#8D6244" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#E8CDAA" stopOpacity={0.9} />
                  </linearGradient>
                  <linearGradient id="snushaLiquidationGradient4" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#C77B4A" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#F0D6B8" stopOpacity={0.9} />
                  </linearGradient>
                </defs>
                <CartesianGrid horizontal={false} strokeDasharray="3 7" stroke="#E9E1D7" />
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="age_bucket"
                  width={112}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#897B6F", fontSize: 10.5, fontWeight: 600 }}
                />
                <Tooltip
                  formatter={(v: any) => [fmtINR(v), "Stock Value"]}
                  contentStyle={{ borderRadius: 14, border: "1px solid #E5D8CA", background: "rgba(255,255,255,.97)", boxShadow: "0 10px 28px rgba(33,28,25,.08)", fontSize: 12 }}
                  labelStyle={{ color: "#897B6F", fontWeight: 600, marginBottom: 4 }}
                  cursor={{ fill: "rgba(169,117,76,.08)" }}
                />
                <Bar
                  dataKey="stock_value"
                  name="Stock Value"
                  radius={[0, 10, 10, 0]}
                  barSize={25}
                  background={{ fill: "#F4EEE6", radius: 10 }}
                  isAnimationActive={true}
                  animationBegin={120}
                  animationDuration={980}
                  animationEasing="ease-out"
                >
                  {(data.liquidation_buckets || []).map((_: any, i: number) => (
                    <Cell key={i} fill={["url(#snushaLiquidationGradient1)", "url(#snushaLiquidationGradient2)", "url(#snushaLiquidationGradient3)", "url(#snushaLiquidationGradient4)"][i % 4]} />
                  ))}
                  <LabelList dataKey="stock_value" position="right" formatter={(value: any) => fmtINR(value)} style={{ fill: "#5F5044", fontSize: 10, fontWeight: 700 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header overview-section-header">
            <div>
              <h3 className="card-title">Revenue by Store</h3>
              <p className="card-sub">Store-wise sales performance and margin snapshot</p>
            </div>
            <span className="overview-section-icon store"><Boxes size={17} /></span>
          </div>
          <div className="table-wrap overview-store-table-wrap">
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
                    <td><div className="overview-store-name"><span className="overview-store-mark"><Boxes size={14} /></span><strong>{s.store}</strong></div></td>
                    <td><span className="overview-store-units">{fmtNum(s.units)}</span><span className="overview-cell-caption">units</span></td>
                    <td><strong className="overview-store-revenue">{fmtINR(s.revenue)}</strong></td>
                    <td><span className={`overview-margin-pill ${Number(s.avg_margin || 0) < 0 ? 'negative' : 'positive'}`}>{Number(s.avg_margin || 0).toFixed(1)}%</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card overview-forecast-card">
          <div className="card-header overview-section-header">
            <div>
              <h3 className="card-title">Forecast Model &amp; Quick Actions</h3>
              <p className="card-sub">{m.model_type || 'Not trained yet'} · Version {m.model_version || '—'}</p>
            </div>
            <button className="btn btn-sm btn-primary overview-forecast-button" onClick={() => onNavigate('forecast')}>View Forecast <ArrowUpRight size={14} /></button>
          </div>
          <div className="overview-forecast-metrics">
            <div className="overview-forecast-metric transfers">
              <span className="overview-forecast-metric-icon"><ArrowLeftRight size={17} /></span>
              <div><span className="overview-forecast-label">Transfers recommended</span><strong><AnimatedNumber value={k.transfers_count || 0} /></strong><small>Inventory movement</small></div>
            </div>
            <div className="overview-forecast-metric orders">
              <span className="overview-forecast-metric-icon"><PackageCheck size={17} /></span>
              <div><span className="overview-forecast-label">Supplier orders</span><strong><AnimatedNumber value={k.orders_count || 0} /></strong><small>Suggested replenishment</small></div>
            </div>
          </div>
          <div className="overview-forecast-meta">
            <div><span>Anchor date</span><strong>{m.forecast_anchor_date || '—'}</strong></div>
            <div><span>Store-product pairs</span><strong><AnimatedNumber value={m.store_product_pairs || 0} /></strong></div>
            <div><span>Holdout MAE</span><strong>{m.metrics_lightgbm?.mae ?? '—'}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}
