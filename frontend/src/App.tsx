import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  UploadCloud,
  ReceiptText,
  CreditCard,
  Building2,
  ShoppingBag,
  Boxes,
  TrendingUp,
  Zap,
  FileBarChart2,
  MessageSquareText,
  FileSpreadsheet,
  FileText,
  Layers,
  ChevronDown,
  Menu,
  X,
  Moon,
  Sun,
} from 'lucide-react';
import { apiGet } from './api';
import { OverviewTab } from './components/OverviewTab';
import { PipelineTab, SalesTab, InwardPaymentsTab, StockTab } from './components/DataTabs';
import { SuppliersTab, ProductsTab } from './components/SuppliersAndProducts';
import { ForecastTab, ActionsTab } from './components/ForecastAndActions';
import { ReportsTab, ChatTab } from './components/ReportsAndChat';
import { TwoLayerMLTab } from './components/TwoLayerMLTab';

const PAGE_DESCRIPTIONS: Record<string, string> = {
  overview: 'A complete view of sales, inventory value, forecast performance and business priorities.',
  'upload-center': 'Upload and manage the datasets used by the SNUSHA analytics pipeline.',
  'tally-erp': 'Manage separate historical Tally and current ERP uploads for the Two-Layer ML workflow.',
  sales: 'Explore transaction-level sales, store performance, product movement and realised margins.',
  inward: 'Review goods received, supplier inward records and payment-related information.',
  stock: 'Understand available inventory, stock valuation, ageing and store-level distribution.',
  products: 'Browse the product catalogue and inspect product-level commercial information.',
  suppliers: 'Compare supplier performance, purchase activity and relationship health.',
  forecast: 'Review expected demand and revenue using the existing forecasting pipeline.',
  'two-layer': 'Inspect the two-layer machine-learning workflow, model outputs and supporting metrics.',
  actions: 'Review recommended business actions for stock, suppliers and inventory liquidation.',
  reports: 'Prepare and export business reports for operations, buying and finance teams.',
  chat: 'Ask questions about the available SNUSHA business data and analytics.',
};

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, section: 'Core' },
  { id: 'sales', label: 'Sales', icon: ReceiptText, section: 'Data' },
  { id: 'inward', label: 'Inward & Payments', icon: CreditCard, section: 'Data' },
  { id: 'stock', label: 'Stock & Valuation', icon: Boxes, section: 'Data' },
  { id: 'products', label: 'Product Catalogue', icon: ShoppingBag, section: 'Data' },
  { id: 'suppliers', label: 'Suppliers', icon: Building2, section: 'Data' },
  { id: 'forecast', label: 'Forecast', icon: TrendingUp, section: 'Intelligence' },
  { id: 'two-layer', label: 'Two-Layer ML Lab', icon: Layers, section: 'Intelligence' },
  { id: 'actions', label: 'Actions Center', icon: Zap, section: 'Intelligence' },
  { id: 'reports', label: 'Report Builder', icon: FileBarChart2, section: 'Output' },
];

export default function App() {
  const [tab, setTab] = useState(() => {
    try {
      const savedTab = window.localStorage.getItem('snusha-active-tab');
      return savedTab && NAV.some((item) => item.id === savedTab) ? savedTab : 'overview';
    } catch {
      return 'overview';
    }
  });
  const [dashboard, setDashboard] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);
  const [uploadMenuOpen, setUploadMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try { return window.localStorage.getItem('snusha-theme') === 'dark' ? 'dark' : 'light'; }
    catch { return 'light'; }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { window.localStorage.setItem('snusha-theme', theme); } catch { /* Theme still works for this session. */ }
  }, [theme]);

  const loadDashboard = () => {
    apiGet('/dashboard').then(setDashboard).catch(() => {});
    apiGet('/health').then(setHealth).catch(() => {});
  };

  useEffect(() => { loadDashboard(); }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('snusha-active-tab', tab);
    } catch {
      // Keep navigation working if browser storage is unavailable.
    }
  }, [tab]);

  const current = NAV.find((n) => n.id === tab) || NAV[0];
  const navigateTo = (id: string) => { setTab(id); setMobileMenuOpen(false); setUploadMenuOpen(false); };
  let lastSection = '';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-badge">S</div>
          <div>
            <h1>SNUSHA</h1>
            <span>Retail Intelligence</span>
          </div>
        </div>

        <div className="sidebar-nav">
          {NAV.map((item) => {
            const Icon = item.icon;
            const showSection = item.section !== lastSection;
            lastSection = item.section;
            return (
              <React.Fragment key={item.id}>
                {showSection && <div className="nav-section">{item.section}</div>}
                <button className={`nav-item ${tab === item.id ? 'active' : ''}`} onClick={() => setTab(item.id)} aria-current={tab === item.id ? 'page' : undefined}>
                  <Icon size={16} strokeWidth={tab === item.id ? 2.2 : 1.8} />
                  <span>{item.label}</span>
                  {tab === item.id && <span className="nav-active-mark" />}
                </button>
              </React.Fragment>
            );
          })}
        </div>

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: health?.pipeline_ready ? '#C88F5B' : '#f2c879', display: 'inline-block' }} />
            <span>{health?.pipeline_ready ? 'Pipeline D0–D4 Ready' : 'API Connected'}</span>
          </div>
          <div style={{ marginTop: 4, fontSize: 11, color: '#897B6F' }}>v{health?.version || '1.0.0'} · 2 Stores Active</div>
        </div>
      </aside>

      <div className="mobile-nav-shell">
        <div className="mobile-nav-bar">
          <div className="mobile-nav-brand">
            <div className="brand-badge">S</div>
            <div><strong>SNUSHA</strong><span>RETAIL INTELLIGENCE</span></div>
          </div>
          <div className="mobile-nav-current">{current.label}</div>
          <button className="mobile-menu-toggle" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={mobileMenuOpen}>
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="mobile-nav-backdrop" onClick={() => setMobileMenuOpen(false)}>
            <nav className="mobile-nav-drawer" aria-label="Mobile navigation" onClick={(event) => event.stopPropagation()}>
              {NAV.map((item, index) => {
                const Icon = item.icon;
                const showSection = index === 0 || NAV[index - 1].section !== item.section;
                return (
                  <React.Fragment key={item.id}>
                    {showSection && <div className="mobile-nav-section">{item.section}</div>}
                    <button className={'mobile-nav-item' + (tab === item.id ? ' active' : '')} onClick={() => navigateTo(item.id)}>
                      <Icon size={17} /><span>{item.label}</span>{tab === item.id && <span className="mobile-nav-active-dot" />}
                    </button>
                  </React.Fragment>
                );
              })}
              <div className="mobile-nav-status">{health?.pipeline_ready ? 'Pipeline D0–D4 Ready' : 'API Connected'} · v{health?.version || '1.0.0'}</div>
            </nav>
          </div>
        )}
      </div>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title">
            <div className="topbar-eyebrow"><span className="topbar-eyebrow-mark" /> SNUSHA <span>/</span> BUSINESS INTELLIGENCE</div>
            <h2>{current.label}</h2>
            <p>{PAGE_DESCRIPTIONS[tab]}</p>
          </div>
          <div className="topbar-actions">
            <button className="btn btn-sm theme-toggle" onClick={() => setTheme((value) => value === 'light' ? 'dark' : 'light')} aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'} title={theme === 'light' ? 'Dark theme' : 'Light theme'}>
              {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
            <span className={`badge topbar-health ${health?.pipeline_ready ? 'badge-green' : 'badge-amber'}`} title="Backend health status">
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', display: 'inline-block', marginRight: 5 }} />
              {health?.pipeline_ready ? 'Analytics ready' : 'Checking data'}
            </span>
            <div style={{ position: 'relative' }}>
              <button className={`btn btn-sm ${tab === 'upload-center' || tab === 'tally-erp' ? 'btn-primary' : ''}`} onClick={() => setUploadMenuOpen((open) => !open)} aria-expanded={uploadMenuOpen}>
                <UploadCloud size={14} /> Upload <ChevronDown size={13} />
              </button>
              {uploadMenuOpen && (
                <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, minWidth: 190, padding: 6, background: '#fff', border: '1px solid #e8e6e1', borderRadius: 10, boxShadow: '0 12px 28px rgba(30, 28, 24, 0.14)', zIndex: 30 }}>
                  <button className="nav-item" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={() => { setTab('upload-center'); setUploadMenuOpen(false); }}>
                    <UploadCloud size={15} /> Uploads
                  </button>
                  <button className="nav-item" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={() => { setTab('tally-erp'); setUploadMenuOpen(false); }}>
                    <Layers size={15} /> Tally &amp; ERP
                  </button>
                </div>
              )}
            </div>
            <div className="topbar-export-group">
            <a className="btn btn-sm topbar-export-btn" href="/api/v1/reports/export/excel" download>
              <FileSpreadsheet size={14} /> Excel
            </a>
            <a className="btn btn-sm topbar-export-btn" href="/api/v1/reports/export/pdf" download>
              <FileText size={14} /> PDF
            </a>
            </div>
            <button className="btn btn-primary btn-sm topbar-ai-btn" onClick={() => setTab('chat')}>
              <MessageSquareText size={14} /> Ask AI
            </button>
          </div>
        </header>

        <main className="content">
          {tab === 'overview' && <OverviewTab data={dashboard} onNavigate={setTab} />}
          {tab === 'upload-center' && <PipelineTab onPipelineComplete={loadDashboard} />}
          {tab === 'tally-erp' && <TwoLayerMLTab initialTab="uploads" />}
          {tab === 'sales' && <SalesTab />}
          {tab === 'inward' && <InwardPaymentsTab />}
          {tab === 'stock' && <StockTab />}
          {tab === 'products' && <ProductsTab />}
          {tab === 'suppliers' && <SuppliersTab />}
          {tab === 'forecast' && <ForecastTab />}
          {tab === 'two-layer' && <TwoLayerMLTab />}
          {tab === 'actions' && <ActionsTab />}
          {tab === 'reports' && <ReportsTab />}
          {tab === 'chat' && <ChatTab />}
        </main>
      </div>
    </div>
  );
}
