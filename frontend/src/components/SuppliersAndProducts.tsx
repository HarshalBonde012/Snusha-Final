import React, { useEffect, useState } from 'react';
import AnimatedNumber from './AnimatedNumber';
import PremiumSelect from './PremiumSelect';
import { Image as ImageIcon, MapPin, Building2, Edit3, Check, X } from 'lucide-react';
import { apiGet, apiPatch, fmtINR, fmtNum } from '../api';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function SuppliersTab() {
  const [data, setData] = useState<any>({ rows: [], summary: {} });
  const [rec, setRec] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<any>(null);

  const load = () => {
    const q = new URLSearchParams({ limit: '200' });
    if (rec) q.set('recommendation', rec);
    if (search) q.set('search', search);
    apiGet(`/suppliers?${q.toString()}`).then(setData).catch(() => {});
  };

  useEffect(() => { load(); }, [rec, search]);

  const saveEdit = async () => {
    if (!editing) return;
    await apiPatch(`/suppliers/${encodeURIComponent(editing.supplier)}`, {
      city: editing.city,
      credit_days: Number(editing.credit_days),
      lead_time_days: Number(editing.lead_time_days),
      on_time_delivery_pct: Number(editing.on_time_score),
    });
    setEditing(null);
    load();
  };

  return (
    <div className="data-page data-page-suppliers">
      <div className="grid-2 data-viz-grid" style={{marginBottom:16}}><div className="card data-viz-card"><div className="card-header"><div><h3 className="card-title">Supplier Recommendation Mix</h3><p className="card-sub">Supplier records only · Continue / Review / Stop</p></div></div><div className="dashboard-chart-stage" style={{height:286}}><ResponsiveContainer key={`${data.summary?.continue_count}-${data.summary?.review_count}-${data.summary?.stop_count}`}><PieChart key={`${data.summary?.continue_count}-${data.summary?.review_count}-${data.summary?.stop_count}`}><Pie key={`${data.summary?.continue_count}-${data.summary?.review_count}-${data.summary?.stop_count}`} data={[{name:'Continue',value:Number(data.summary?.continue_count||0)},{name:'Review',value:Number(data.summary?.review_count||0)},{name:'Stop',value:Number(data.summary?.stop_count||0)}]} dataKey="value" nameKey="name" innerRadius={72} outerRadius={104} paddingAngle={2} cornerRadius={4} stroke="none" strokeWidth={0} isAnimationActive={true} animationBegin={0} animationDuration={1400} animationEasing="ease-out"><Cell fill="#8A7658"/><Cell fill="#C88F5B"/><Cell fill="#98634F"/></Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer></div></div><div className="card data-viz-card"><div className="card-header"><div><h3 className="card-title">Supplier Score Distribution</h3><p className="card-sub">Score bands calculated from listed suppliers</p></div></div><div className="dashboard-chart-stage" style={{height:286}}><ResponsiveContainer key={JSON.stringify(data.rows)}><BarChart key={JSON.stringify(data.rows)} data={[{band:'0–49',count:(data.rows||[]).filter((r:any)=>Number(r.supplier_score)<50).length},{band:'50–69',count:(data.rows||[]).filter((r:any)=>Number(r.supplier_score)>=50&&Number(r.supplier_score)<70).length},{band:'70–100',count:(data.rows||[]).filter((r:any)=>Number(r.supplier_score)>=70).length}]}><CartesianGrid vertical={false} strokeDasharray="3 6"/><XAxis dataKey="band"/><YAxis allowDecimals={false}/><Tooltip/><Bar key={JSON.stringify(data.rows)} dataKey="count" name="Suppliers" radius={[7,7,0,0]} isAnimationActive={true} animationBegin={0} animationDuration={1400} animationEasing="ease-out">{[{band:"0–49"},{band:"50–69"},{band:"70–100"}].map((x:any,i:number)=><Cell key={x.band} fill={["#75452F","#A65F3B","#8D6244"][i]}/>)}</Bar></BarChart></ResponsiveContainer></div></div></div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Suppliers</div>
          <div className="kpi-value"><AnimatedNumber value={data.summary?.total || 0} /></div>
          <div className="kpi-note">Avg score: {data.summary?.avg_score || 0}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Continue</div>
          <div className="kpi-value" style={{ color: '#8A7658' }}><AnimatedNumber value={data.summary?.continue_count || 0} /></div>
          <div className="kpi-note">Score ≥ 70</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Review</div>
          <div className="kpi-value" style={{ color: '#c58a2b' }}><AnimatedNumber value={data.summary?.review_count || 0} /></div>
          <div className="kpi-note">Score 50–69.9</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Stop</div>
          <div className="kpi-value" style={{ color: '#c95e59' }}><AnimatedNumber value={data.summary?.stop_count || 0} /></div>
          <div className="kpi-note">Score &lt; 50</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Supplier Scorecard</h3>
            <p className="card-sub">On-Time Delivery 30% + Quality 30% + Sell-Through 25% + Margin 15%</p>
          </div>
        </div>
        <div className="filter-bar">
          <input className="input" placeholder="Search supplier or city..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <PremiumSelect className="select" value={rec} onChange={(e) => setRec(e.target.value)}>
            <option value="">All Recommendations</option>
            <option value="Continue">Continue</option>
            <option value="Review">Review</option>
            <option value="Stop">Stop</option>
          </PremiumSelect>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Supplier</th><th>City</th><th>Score</th><th>On-Time</th><th>Quality</th><th>Sell-Thru</th><th>Return %</th><th>Credit Days</th><th>Lead Time</th><th>Action</th><th>Edit</th>
              </tr>
            </thead>
            <tbody>
              {(data.rows || []).map((r: any) => (
                <tr key={r.supplier}>
                  <td title={r.supplier}><strong>{r.supplier}</strong></td>
                  <td>{r.city}</td>
                  <td><strong>{r.supplier_score}</strong></td>
                  <td>{r.on_time_score}</td>
                  <td>{r.quality_score}</td>
                  <td>{r.sell_through_pct}%</td>
                  <td>{r.return_rate_pct}%</td>
                  <td>{r.credit_days}d</td>
                  <td>{r.lead_time_days}d</td>
                  <td>
                    <span className={`badge ${r.recommendation === 'Continue' ? 'badge-green' : r.recommendation === 'Review' ? 'badge-amber' : 'badge-red'}`}>
                      {r.recommendation}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-sm" onClick={() => setEditing({ ...r })}><Edit3 size={12} /> Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', display: 'grid', placeItems: 'center', zIndex: 50 }}>
          <div className="card" style={{ width: 420, maxWidth: '92vw' }}>
            <h3 className="card-title" style={{ marginBottom: 14 }}>Edit Supplier: {editing.supplier}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ fontSize: 12 }}>City
                <input className="input" style={{ width: '100%', marginTop: 4 }} value={editing.city} onChange={(e) => setEditing({ ...editing, city: e.target.value })} />
              </label>
              <label style={{ fontSize: 12 }}>Credit Days (used for estimated due dates)
                <input type="number" className="input" style={{ width: '100%', marginTop: 4 }} value={editing.credit_days} onChange={(e) => setEditing({ ...editing, credit_days: e.target.value })} />
              </label>
              <label style={{ fontSize: 12 }}>Lead Time Days
                <input type="number" className="input" style={{ width: '100%', marginTop: 4 }} value={editing.lead_time_days} onChange={(e) => setEditing({ ...editing, lead_time_days: e.target.value })} />
              </label>
              <label style={{ fontSize: 12 }}>On-Time Delivery % (0–100)
                <input type="number" className="input" style={{ width: '100%', marginTop: 4 }} value={editing.on_time_score} onChange={(e) => setEditing({ ...editing, on_time_score: e.target.value })} />
              </label>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
                <button className="btn" onClick={() => setEditing(null)}><X size={13} /> Cancel</button>
                <button className="btn btn-primary" onClick={saveEdit}><Check size={13} /> Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProductNameTick({ x, y, payload }: any) {
  const words = String(payload?.value ?? '').trim().split(/\\s+/);
  const lines: string[] = [];
  let line = '';
  words.forEach((word: string) => {
    const next = line ? line + ' ' + word : word;
    if (next.length > 19 && line) { lines.push(line); line = word; }
    else line = next;
  });
  if (line) lines.push(line);
  const shown = lines.slice(0, 2);
  if (lines.length > 2) shown[1] = shown[1].slice(0, 16) + '…';
  return <g transform={`translate(${x},${y})`}><text textAnchor="end" fill="#5e667a" fontSize={9.5} fontWeight={550}>{shown.map((part, index) => <tspan key={index} x={-10} dy={index === 0 ? (shown.length > 1 ? -5 : 3) : 12}>{part}</tspan>)}</text></g>;
}

export function ProductsTab() {
  const [data, setData] = useState<any>({ rows: [], categories: [] });
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<any>(null);

  const load = () => {
    const q = new URLSearchParams({ limit: '120' });
    if (category) q.set('category', category);
    if (search) q.set('search', search);
    apiGet(`/products?${q.toString()}`).then(setData).catch(() => {});
  };

  useEffect(() => { load(); }, [category, search]);

  const categoryMix = Object.values((data.rows || []).reduce((a: any, r: any) => {
    const key = r.category || 'Uncategorised';
    a[key] = a[key] || { category: key, count: 0 };
    a[key].count += 1;
    return a;
  }, {})) as any[];
  categoryMix.sort((a: any, b: any) => b.count - a.count);
  const totalCategoryProducts = categoryMix.reduce((sum: number, item: any) => sum + item.count, 0);
  const topProducts = [...(data.rows || [])]
    .sort((a: any, b: any) => Number(b.total_sold_qty || 0) - Number(a.total_sold_qty || 0))
    .slice(0, 10);
  const categoryColors = ["#75452F", "#A65F3B", "#C77B4A", "#D99A62", "#E8B982", "#B87955", "#F0D6B8"];

  const saveEdit = async () => {
    if (!editing) return;
    await apiPatch(`/products/${encodeURIComponent(editing.product)}`, {
      picture_link: editing.picture_link,
      color: editing.color,
      theme: editing.theme,
    });
    setEditing(null);
    load();
  };

  return (
    <div className="data-page data-page-products">
      <div className="grid-2 data-viz-grid product-analytics-grid" style={{marginBottom:16}}>
        <div className="card data-viz-card product-mix-card">
          <div className="card-header"><div><h3 className="card-title">Product Mix by Category</h3><p className="card-sub">Catalogue records · share of listed products</p></div><span className="analytics-chip">{data.total_rows || data.rows?.length || 0} products</span></div>
          <div className="product-mix-layout">
            <div className="product-mix-donut"><ResponsiveContainer key={JSON.stringify(categoryMix)}><PieChart key={JSON.stringify(categoryMix)}><Pie key={JSON.stringify(categoryMix)} data={categoryMix} dataKey="count" nameKey="category" innerRadius={72} outerRadius={104} paddingAngle={2} cornerRadius={4} stroke="none" strokeWidth={0} isAnimationActive={true} animationBegin={0} animationDuration={1400} animationEasing="ease-out">{categoryMix.map((entry:any,i:number)=><Cell key={entry.category} fill={categoryColors[i % categoryColors.length]}/>)}</Pie><Tooltip formatter={(value:any,name:any)=>[`${value} products`,name]}/></PieChart></ResponsiveContainer><div className="product-mix-center"><strong><AnimatedNumber value={data.total_rows || data.rows?.length || 0} /></strong><span>PRODUCTS</span></div></div>
            <div className="product-category-legend">{categoryMix.map((entry:any,i:number)=><div className="product-category-row" key={entry.category}><div className="product-category-row-main"><span className="product-category-dot" style={{background:categoryColors[i % categoryColors.length]}}/><span className="product-category-name" title={entry.category}>{entry.category}</span><strong>{entry.count}</strong><small>{totalCategoryProducts ? Math.round(entry.count / totalCategoryProducts * 100) : 0}%</small></div><div className="product-category-track"><span style={{width:`${totalCategoryProducts ? entry.count / totalCategoryProducts * 100 : 0}%`,background:categoryColors[i % categoryColors.length]}}/></div></div>)}</div>
          </div>
        </div>
        <div className="card data-viz-card product-top-card">
          <div className="card-header"><div><h3 className="card-title">Top Products by Units Sold</h3><p className="card-sub">Best-selling products in the catalogue</p></div><span className="analytics-chip">TOP 10</span></div>
          <div className="product-top-chart"><ResponsiveContainer key={JSON.stringify(topProducts)}><BarChart key={JSON.stringify(topProducts)} data={topProducts} layout="vertical" margin={{left:4,right:22,top:8,bottom:8}} barCategoryGap="19%"><CartesianGrid horizontal={false} stroke="#E9E1D7" strokeDasharray="3 5"/><XAxis type="number" tick={{fontSize:10,fill:"#897B6F"}} axisLine={false} tickLine={false} tickMargin={9} allowDecimals={false}/><YAxis type="category" dataKey="product" width={176} interval={0} tick={<ProductNameTick/>} axisLine={false} tickLine={false} tickMargin={10}/><Tooltip formatter={(value:any)=>[`${Number(value||0).toLocaleString("en-IN")} units`,"Units sold"]} contentStyle={{borderRadius:12,border:"1px solid #E5D8CA",boxShadow:"0 10px 26px rgba(33,28,25,.12)",fontSize:11}} cursor={{fill:"rgba(169,117,76,.055)"}}/><Bar key={JSON.stringify(topProducts)} dataKey="total_sold_qty" name="Units sold" radius={[0,8,8,0]} maxBarSize={23} background={{fill:"#f1f2f7",radius:8}} isAnimationActive={false}>{topProducts.map((p:any,i:number)=><Cell key={p.product} fill={categoryColors[i % categoryColors.length]}/>)}</Bar></BarChart></ResponsiveContainer></div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <input className="input" placeholder="Search product, supplier, city, theme..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ minWidth: 260 }} />
          <PremiumSelect className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            {(data.categories || []).map((c: string) => <option key={c} value={c}>{c}</option>)}
          </PremiumSelect>
          <span style={{ fontSize: 12.5, color: '#858680', marginLeft: 'auto' }}>
            {data.total_rows || 0} products tagged with supplier name, city &amp; picture link
          </span>
        </div>
      </div>

      <div className="product-grid">
        {(data.rows || []).map((p: any) => (
          <div className="product-card" key={p.product}>
            <div className="product-img">
              {p.picture_link ? (
                <img src={p.picture_link} alt={p.product} onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
              ) : (
                <div className="product-image-empty"><span className="product-image-monogram">{String(p.category || p.product || 'P').trim().slice(0,1).toUpperCase()}</span><strong>{p.category || 'Product'}</strong><small>Product image not added</small></div>
              )}
            </div>
            <div className="product-body">
              <div className="product-title">{p.product}</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span className="badge badge-copper">{p.category}</span>
                <span className="badge badge-slate">{p.color}</span>
              </div>
              <div style={{ fontSize: 12, color: '#62635e', display: 'flex', alignItems: 'center', gap: 5, marginTop: 4 }}>
                <Building2 size={13} color="#858680" /> <span title={p.supplier}>{p.supplier}</span>
              </div>
              <div style={{ fontSize: 12, color: '#62635e', display: 'flex', alignItems: 'center', gap: 5 }}>
                <MapPin size={13} color="#858680" /> {p.supplier_city || 'Unknown'}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 8, borderTop: '1px solid #f7f6f3', fontSize: 12.5 }}>
                <span><strong>{fmtINR(p.selling_price)}</strong> · {fmtNum(p.total_sold_qty)} sold</span>
                <button className="btn btn-sm" onClick={() => setEditing({ ...p })}><Edit3 size={12} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', display: 'grid', placeItems: 'center', zIndex: 50 }}>
          <div className="card" style={{ width: 440, maxWidth: '92vw' }}>
            <h3 className="card-title" style={{ marginBottom: 14 }}>Edit Product Card</h3>
            <div style={{ fontSize: 12.5, color: '#858680', marginBottom: 10 }}>{editing.product}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ fontSize: 12 }}>Picture URL
                <input className="input" style={{ width: '100%', marginTop: 4 }} placeholder="https://..." value={editing.picture_link || ''} onChange={(e) => setEditing({ ...editing, picture_link: e.target.value })} />
              </label>
              <label style={{ fontSize: 12 }}>Color
                <input className="input" style={{ width: '100%', marginTop: 4 }} value={editing.color || ''} onChange={(e) => setEditing({ ...editing, color: e.target.value })} />
              </label>
              <label style={{ fontSize: 12 }}>Theme / Design
                <input className="input" style={{ width: '100%', marginTop: 4 }} value={editing.theme || ''} onChange={(e) => setEditing({ ...editing, theme: e.target.value })} />
              </label>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
                <button className="btn" onClick={() => setEditing(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={saveEdit}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
