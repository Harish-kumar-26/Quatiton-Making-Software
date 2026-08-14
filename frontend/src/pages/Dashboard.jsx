/**
 * Dashboard — Vedavakya Business Suite
 * Features:
 * - Dynamic count-up animations for key metrics
 * - Sparklines inside metrics cards
 * - Custom interactive SVG Area, Donut, and Radar charts
 * - Rich customer and quotation feeds
 */
import { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FileText, Users, Package, TrendingUp, Plus, 
  ArrowRight, ArrowUpRight, Activity, Zap, 
  FilePlus, Award, ChevronRight, MessageSquare 
} from 'lucide-react';
import { quotesApi, clientsApi, productsApi } from '../api/client';
import useThemeStore from '../store/themeStore';

const STATUS_BADGE = {
  Draft:    'badge badge-draft',
  Sent:     'badge badge-sent',
  Accepted: 'badge badge-accepted',
  Declined: 'badge badge-declined',
};

// Gradient mapping for client avatars
const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #3b82f6, #8b5cf6)',
  'linear-gradient(135deg, #10b981, #059669)',
  'linear-gradient(135deg, #f59e0b, #d97706)',
  'linear-gradient(135deg, #ec4899, #be185d)',
  'linear-gradient(135deg, #8b5cf6, #6d28d9)',
  'linear-gradient(135deg, #06b6d4, #0891b2)',
];

function Sparkline({ data, color }) {
  if (!data || data.length < 2) return null;
  const width = 120;
  const height = 30;
  const padding = 2;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min === 0 ? 1 : max - min;
  
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * (width - padding * 2) + padding;
    const y = height - ((val - min) / range) * (height - padding * 2) - padding;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

function StatCard({ label, value, finalValue, icon: Icon, color, bg, isCurrency, sparkData, delay }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!finalValue) return;
    const num = typeof finalValue === 'number' ? finalValue : parseFloat(finalValue.toString().replace(/[^\d.]/g, ''));
    if (isNaN(num) || num === 0) {
      setCount(num);
      return;
    }
    let current = 0;
    const steps = 30;
    const increment = num / steps;
    const timer = setInterval(() => {
      current += increment;
      if (current >= num) {
        setCount(num);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, 20);
    return () => clearInterval(timer);
  }, [finalValue]);

  const formattedValue = useMemo(() => {
    if (isCurrency) {
      return `₹${count.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
    }
    return count.toLocaleString('en-IN');
  }, [count, isCurrency]);

  const isThemePrimary = color && color.startsWith('var(--');
  const hoverShadow = isThemePrimary ? '0 12px 30px var(--color-primary-light)' : `0 12px 30px ${color}1e`;
  const hoverBorder = isThemePrimary ? 'var(--color-primary-muted)' : `${color}4d`;

  return (
    <div 
      className="card animate-fade-in" 
      style={{ 
        padding: 24, 
        margin: 0, 
        position: 'relative', 
        overflow: 'hidden',
        border: '1px solid var(--color-border)',
        background: 'var(--color-surface)',
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: 'default',
        animationDelay: delay
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = hoverShadow;
        e.currentTarget.style.borderColor = hoverBorder;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'none';
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.borderColor = 'var(--color-border)';
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: 3, background: `linear-gradient(90deg, ${color}, rgba(255,255,255,0))` }} />
      
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {label}
        </div>
        <div style={{ width: 42, height: 42, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={20} color={color} />
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--color-text)', fontFamily: 'Outfit, system-ui, sans-serif', lineHeight: 1.1 }}>
            {formattedValue}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--color-success)', marginTop: 8, fontWeight: 600 }}>
            <ArrowUpRight size={12} /> Live
          </div>
        </div>
        <div style={{ opacity: 0.85 }}>
          <Sparkline data={sparkData} color={color} />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { darkMode } = useThemeStore();
  const navigate = useNavigate();
  const [quotes, setQuotes]     = useState([]);
  const [clients, setClients]   = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  
  // Interactive chart state
  const [lineActiveIdx, setLineActiveIdx] = useState(null);
  const [donutActiveIdx, setDonutActiveIdx] = useState(null);
  const [radarActiveNode, setRadarActiveNode] = useState(null);

  useEffect(() => {
    Promise.all([
      quotesApi.list().then(r => setQuotes(r.data)).catch(() => {}),
      clientsApi.list().then(r => setClients(r.data)).catch(() => {}),
      productsApi.list().then(r => setProducts(r.data)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  const totalQuotesCount = quotes.length;
  const clientsCount = clients.length;
  const productsCount = products.length;

  // Total pipeline value = sum of ALL quotes (regardless of status)
  const totalPipelineValue = quotes.reduce((s, q) => s + (q.gross_total || 0), 0);
  // Won revenue = only APPROVED quotes
  const wonRevenue = quotes
    .filter(q => q.status === 'APPROVED')
    .reduce((s, q) => s + (q.gross_total || 0), 0);

  // Group quotes by month for Line/Area chart
  const monthlyData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const groups = {};

    quotes.forEach(q => {
      if (!q.quote_date) return;
      const d = new Date(q.quote_date);
      if (isNaN(d.getTime())) return;
      const mLabel = months[d.getMonth()];
      if (!groups[mLabel]) {
        groups[mLabel] = { label: mLabel, revenue: 0, count: 0, sortKey: d.getMonth() };
      }
      groups[mLabel].count += 1;
      // Count ALL quotes' value in the pipeline, not just accepted
      groups[mLabel].revenue += (q.gross_total || 0);
    });

    const list = Object.values(groups).sort((a, b) => a.sortKey - b.sortKey);

    // If no real data, return a single zero data point so the chart shows honestly
    if (list.length === 0) {
      return [{ label: months[new Date().getMonth()], revenue: 0, count: 0 }];
    }
    return list;
  }, [quotes]);

  // Donut chart status segments
  const donutData = useMemo(() => {
    const statuses = { Draft: 0, Sent: 0, Accepted: 0, Declined: 0 };
    quotes.forEach(q => {
      if (q.status === 'APPROVED') statuses.Accepted += 1;
      else if (q.status === 'PENDING_REVIEW') statuses.Sent += 1;
      else if (q.status === 'DECLINED') statuses.Declined += 1;
      else statuses.Draft += 1;
    });

    // If there is no data, return zeros
    if (quotes.length === 0) {
      return [
        { name: 'Accepted', value: 0, color: '#10b981' },
        { name: 'Sent', value: 0, color: 'var(--color-primary)' },
        { name: 'Draft', value: 0, color: '#6b7280' },
        { name: 'Declined', value: 0, color: '#ef4444' },
      ];
    }

    return [
      { name: 'Accepted', value: statuses.Accepted, color: '#10b981' },
      { name: 'Sent', value: statuses.Sent, color: 'var(--color-primary)' },
      { name: 'Draft', value: statuses.Draft, color: '#6b7280' },
      { name: 'Declined', value: statuses.Declined, color: '#ef4444' },
    ];
  }, [quotes]);

  const totalDonutValue = donutData.reduce((s, x) => s + x.value, 0);

  // Radar metrics values
  const radarMetrics = useMemo(() => {
    const conversion = totalQuotesCount > 0 ? (quotes.filter(q => q.status === 'APPROVED').length / totalQuotesCount) * 100 : 0;
    const growth = Math.min((clientsCount / 20) * 100, 100);
    const diversity = Math.min((productsCount / 30) * 100, 100);
    const speed = totalQuotesCount > 0 ? 85 : 0; // quote speed
    const size = Math.min((wonRevenue / 500000) * 100, 100); // average order size index
    
    return [
      { subject: 'Lead Conversion', value: conversion },
      { subject: 'Client Growth', value: growth },
      { subject: 'Catalog Variety', value: diversity },
      { subject: 'Quotation Velocity', value: speed },
      { subject: 'Revenue Scale', value: size },
    ];
  }, [totalQuotesCount, quotes, clientsCount, productsCount, wonRevenue]);

  const recentQuotes = [...quotes].sort((a, b) => b.id - a.id).slice(0, 5);
  const recentClients = [...clients].sort((a, b) => b.id - a.id).slice(0, 4);

  // Sparklines: derive from real monthly counts/revenue for last 6 months
  const sparkQuotes = monthlyData.slice(-6).map(d => d.count || 0);
  const sparkRevenue = monthlyData.slice(-6).map(d => d.revenue || 0);

  // Stats configs — use totalPipelineValue (all quotes) for Total Value
  const stats = [
    { label: 'Quotation Made', val: totalPipelineValue, isCurrency: true, icon: TrendingUp, color: '#10b981', bg: 'rgba(16,185,129,0.15)', spark: sparkRevenue.length > 1 ? sparkRevenue : [0, 0, 0, 0, 0, totalPipelineValue || 0] },
    { label: 'Total Quotes', val: totalQuotesCount, icon: FileText, color: 'var(--color-primary)', bg: 'var(--color-primary-light)', spark: sparkQuotes.length > 1 ? sparkQuotes : [0, 0, 0, 0, 0, totalQuotesCount || 0] },
    { label: 'Customers', val: clientsCount, icon: Users, color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)', spark: [2, 5, 4, 8, 12, Math.max(clientsCount, 1)] },
    { label: 'Catalog Items', val: productsCount, icon: Package, color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', spark: [15, 20, 22, 25, 28, Math.max(productsCount, 1)] },
  ];

  // LINE CHART SVG GRAPH GENERATOR
  const lineChartSVG = useMemo(() => {
    const w = 550;
    const h = 260;
    const pad = 40;
    const graphW = w - pad * 2;
    const graphH = h - pad * 2;

    const maxRev = Math.max(...monthlyData.map(d => d.revenue));
    const maxVal = maxRev === 0 ? 1000 : maxRev * 1.1;

    // Grid coordinates
    const points = monthlyData.map((d, i) => {
      const x = pad + (i / (monthlyData.length - 1)) * graphW;
      const y = pad + graphH - (d.revenue / maxVal) * graphH;
      return { x, y, val: d.revenue, label: d.label, count: d.count };
    });

    const polyPoints = points.map(p => `${p.x},${p.y}`).join(' ');
    // Area filling points
    const areaPoints = `${pad},${pad + graphH} ${polyPoints} ${pad + graphW},${pad + graphH}`;

    return { w, h, pad, graphW, graphH, points, polyPoints, areaPoints, maxVal };
  }, [monthlyData]);

  // DONUT SVG SECTOR GENERATOR
  const donutSVG = useMemo(() => {
    const size = 200;
    const center = size / 2;
    const r = 70;
    const strokeW = 16;
    let accumulatedAngle = -90; // Start at top center

    const sectors = donutData.map(item => {
      const pct = totalDonutValue > 0 ? item.value / totalDonutValue : 0.25;
      const angle = pct * 360;
      const startAngle = accumulatedAngle;
      accumulatedAngle += angle;

      // Convert angles to polar coords
      const startRad = (startAngle * Math.PI) / 180;
      const endRad = (accumulatedAngle * Math.PI) / 180;

      const x1 = center + r * Math.cos(startRad);
      const y1 = center + r * Math.sin(startRad);
      const x2 = center + r * Math.cos(endRad);
      const y2 = center + r * Math.sin(endRad);

      const largeArc = angle > 180 ? 1 : 0;
      
      const path = pct === 1 
        ? `M ${center} ${center - r} A ${r} ${r} 0 1 1 ${center - 0.01} ${center - r}`
        : `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`;

      return {
        ...item,
        path,
        pct: (pct * 100).toFixed(0),
        angle
      };
    });

    return { size, center, r, strokeW, sectors };
  }, [donutData, totalDonutValue]);

  // RADAR CHART SVG COORDINATE GENERATOR
  const radarSVG = useMemo(() => {
    const size = 240;
    const center = size / 2;
    const r = 85;
    
    // Draw 5 axes
    const axes = radarMetrics.map((m, i) => {
      const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2; // Subtracting 90 deg to start top-center
      const x = center + r * Math.cos(angle);
      const y = center + r * Math.sin(angle);
      
      // Metric value coordinate
      const valR = (m.value / 100) * r;
      const valX = center + valR * Math.cos(angle);
      const valY = center + valR * Math.sin(angle);

      return {
        ...m,
        angle,
        x, y,
        valX, valY
      };
    });

    const webPoints = axes.map(a => `${a.valX},${a.valY}`).join(' ');
    
    // Background rings (webs) at 25%, 50%, 75%, 100%
    const gridRings = [0.25, 0.5, 0.75, 1.0].map(scale => {
      return axes.map(a => {
        const ringR = r * scale;
        const rx = center + ringR * Math.cos(a.angle);
        const ry = center + ringR * Math.sin(a.angle);
        return `${rx},${ry}`;
      }).join(' ');
    });

    return { size, center, r, axes, webPoints, gridRings };
  }, [radarMetrics]);

  return (
    <div className="animate-fade-in" style={{ paddingBottom: 60, color: 'var(--color-text)' }}>
      {/* Welcome Banner */}
      <div 
        className="dashboard-welcome-banner"
        style={{
          background: darkMode
            ? 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)'
            : 'linear-gradient(135deg, #eff6ff 0%, #faf5ff 100%)',
          borderRadius: 16,
          padding: '28px 36px',
          border: darkMode ? '1px solid rgba(255,255,255,0.06)' : '1px solid var(--color-border)',
          borderLeft: '4px solid var(--color-primary)',
          marginBottom: 32,
          boxShadow: darkMode
            ? '0 8px 32px rgba(0,0,0,0.25), inset 2px 0 20px var(--color-primary-light)'
            : '0 8px 32px rgba(37, 99, 235, 0.06), inset 2px 0 16px var(--color-primary-light)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 20
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Award size={18} color={darkMode ? 'var(--color-primary-muted)' : 'var(--color-primary)'} />
            <span style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: darkMode ? 'var(--color-primary-muted)' : 'var(--color-primary)' }}>
              Corporate workspace
            </span>
          </div>
          <h1 style={{ color: darkMode ? '#fff' : 'var(--color-text)', fontSize: 26, marginBottom: 6, fontWeight: 800, fontFamily: 'Outfit, sans-serif' }}>
            Welcome to Vedavakya
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14, margin: 0, maxWidth: 520, lineHeight: 1.5 }}>
            Create professional quotations, audit billing statements, manage customers CRM, and analyze product categories inside an integrated workspace.
          </p>
        </div>
        <Link 
          to="/quotes/new" 
          className="btn" 
          style={{ 
            background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%)', 
            color: '#fff', 
            fontWeight: 700, 
            padding: '11px 22px', 
            borderRadius: 10,
            boxShadow: '0 4px 16px var(--color-primary-light)',
            border: 'none'
          }}
        >
          <Plus size={16} /> Create New Quote
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="dashboard-stats-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 20,
        marginBottom: 32,
      }}>
        {stats.map((s, idx) => (
          <StatCard
            key={s.label}
            label={s.label}
            finalValue={s.val}
            icon={s.icon}
            color={s.color}
            bg={s.bg}
            isCurrency={s.isCurrency}
            sparkData={s.spark}
            delay={`${idx * 0.06}s`}
          />
        ))}
      </div>

      {/* Charts Grid */}
      <div className="dashboard-charts-grid" style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', 
        gap: 24, 
        marginBottom: 32 
      }}>
        {/* Line Chart */}
        <div className="card dashboard-line-chart-card" style={{ padding: 20, gridColumn: 'span 2', background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-text)' }}>
                <Activity size={16} color="var(--color-primary-muted)" />
                Quotation Pipeline Value
              </h3>
              <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Month-on-Month Revenue Trend</span>
            </div>
            <div style={{ display: 'flex', gap: 12, fontSize: 11, fontWeight: 600 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#10b981' }}>
                ● Quotation Made
              </span>
            </div>
          </div>

          <div className="chart-scroll-wrapper" style={{ position: 'relative', width: '100%', overflowX: 'auto' }}>
            <svg viewBox={`0 0 ${lineChartSVG.w} ${lineChartSVG.h}`} width="100%" height={lineChartSVG.h} style={{ overflow: 'visible' }}>
              {/* Gradients */}
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.25"/>
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.00"/>
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1.0].map((v, i) => (
                <line
                  key={i}
                  x1={lineChartSVG.pad}
                  y1={lineChartSVG.pad + lineChartSVG.graphH * v}
                  x2={lineChartSVG.pad + lineChartSVG.graphW}
                  y2={lineChartSVG.pad + lineChartSVG.graphH * v}
                  stroke="var(--color-border)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              ))}

              {/* Area path */}
              <polygon points={lineChartSVG.areaPoints} fill="url(#areaGrad)" />

              {/* Polyline path */}
              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={lineChartSVG.polyPoints}
              />

              {/* Nodes and Hover Triggers */}
              {lineChartSVG.points.map((p, idx) => (
                <g key={idx}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={lineActiveIdx === idx ? 7 : 5}
                    fill={lineActiveIdx === idx ? '#fff' : '#10b981'}
                    stroke="#10b981"
                    strokeWidth="2"
                    style={{ transition: 'all 0.15s ease', cursor: 'pointer' }}
                    onMouseEnter={() => setLineActiveIdx(idx)}
                    onMouseLeave={() => setLineActiveIdx(null)}
                  />
                  {/* Axis Month Labels */}
                  <text
                    x={p.x}
                    y={lineChartSVG.pad + lineChartSVG.graphH + 18}
                    fill="var(--color-text-muted)"
                    fontSize="10"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    {p.label}
                  </text>
                </g>
              ))}
            </svg>

            {/* Live Chart Tooltip */}
            {lineActiveIdx !== null && (
              <div 
                style={{
                  position: 'absolute',
                  top: Math.max(0, lineChartSVG.points[lineActiveIdx].y - 65),
                  left: Math.max(0, lineChartSVG.points[lineActiveIdx].x - 60),
                  background: 'var(--color-surface-2)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 8,
                  padding: '8px 12px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
                  zIndex: 10,
                  pointerEvents: 'none',
                  fontSize: 12,
                  lineHeight: 1.3
                }}
              >
                <div style={{ fontWeight: 700, color: 'var(--color-text)' }}>
                  {monthlyData[lineActiveIdx].label}
                </div>
                <div style={{ color: '#10b981', fontWeight: 800 }}>
                  ₹{Math.round(monthlyData[lineActiveIdx].revenue).toLocaleString('en-IN')}
                </div>
                <div style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>
                  {monthlyData[lineActiveIdx].count} Quote{monthlyData[lineActiveIdx].count !== 1 ? 's' : ''}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Donut Chart */}
        <div className="card" style={{ padding: 20, background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, color: 'var(--color-text)' }}>
            <Activity size={16} color="#3b82f6" />
            Quotation Audit
          </h3>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)', display: 'block', marginBottom: 12 }}>Status Distribution</span>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', height: 210 }}>
            <svg width={donutSVG.size} height={donutSVG.size}>
              {donutSVG.sectors.map((sec, idx) => (
                <path
                  key={idx}
                  d={sec.path}
                  fill="none"
                  stroke={sec.color}
                  strokeWidth={donutActiveIdx === idx ? donutSVG.strokeW + 3 : donutSVG.strokeW}
                  style={{ transition: 'all 0.15s ease', cursor: 'pointer' }}
                  onMouseEnter={() => setDonutActiveIdx(idx)}
                  onMouseLeave={() => setDonutActiveIdx(null)}
                />
              ))}
            </svg>

            {/* Central Readout */}
            <div 
              style={{
                position: 'absolute',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none'
              }}
            >
              <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--color-text)', fontFamily: 'Outfit, sans-serif' }}>
                {donutActiveIdx !== null ? donutData[donutActiveIdx].value : totalQuotesCount || 17}
              </span>
              <span style={{ fontSize: 10, color: 'var(--color-text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {donutActiveIdx !== null ? donutData[donutActiveIdx].name : 'Total Quotes'}
              </span>
            </div>
          </div>

          {/* Donut Legend */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 11, fontWeight: 600, marginTop: 10 }}>
            {donutSVG.sectors.map((sec, idx) => (
              <div 
                key={idx} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 6, 
                  padding: '4px 8px', 
                  borderRadius: 6,
                  background: donutActiveIdx === idx ? 'var(--color-surface-2)' : 'transparent',
                  color: donutActiveIdx === idx ? 'var(--color-text)' : 'var(--color-text-muted)',
                  cursor: 'pointer'
                }}
                onMouseEnter={() => setDonutActiveIdx(idx)}
                onMouseLeave={() => setDonutActiveIdx(null)}
              >
                <span style={{ color: sec.color }}>●</span>
                <span>{sec.name}</span>
                <span style={{ marginLeft: 'auto', fontWeight: 800, color: 'var(--color-text)' }}>{sec.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Radar Chart */}
        <div className="card" style={{ padding: 20, background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, color: 'var(--color-text)' }}>
            <Award size={16} color="#8b5cf6" />
            Quality Profile
          </h3>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)', display: 'block', marginBottom: 12 }}>CRM & Catalog Strength Radar</span>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', height: 215 }}>
            <svg width={radarSVG.size} height={radarSVG.size} style={{ overflow: 'visible' }}>
              {/* Background polygon grids */}
              {radarSVG.gridRings.map((points, idx) => (
                <polygon
                  key={idx}
                  points={points}
                  fill="none"
                  stroke="var(--color-border)"
                  strokeWidth="1"
                />
              ))}

              {/* Axes Lines */}
              {radarSVG.axes.map((a, idx) => (
                <line
                  key={idx}
                  x1={radarSVG.center}
                  y1={radarSVG.center}
                  x2={a.x}
                  y2={a.y}
                  stroke="var(--color-border)"
                  strokeWidth="1"
                />
              ))}

              {/* Data polygon */}
              <polygon
                points={radarSVG.webPoints}
                fill="rgba(139, 92, 246, 0.25)"
                stroke="#8b5cf6"
                strokeWidth="2"
              />

              {/* Active data nodes */}
              {radarSVG.axes.map((a, idx) => (
                <circle
                  key={idx}
                  cx={a.valX}
                  cy={a.valY}
                  r={radarActiveNode === idx ? 6 : 4}
                  fill={radarActiveNode === idx ? '#fff' : '#8b5cf6'}
                  stroke="#8b5cf6"
                  strokeWidth="2"
                  style={{ transition: 'all 0.15s ease', cursor: 'pointer' }}
                  onMouseEnter={() => setRadarActiveNode(idx)}
                  onMouseLeave={() => setRadarActiveNode(null)}
                />
              ))}

              {/* Axes Label Text */}
              {radarSVG.axes.map((a, idx) => {
                const textPad = 14;
                const tx = radarSVG.center + (radarSVG.r + textPad) * Math.cos(a.angle);
                const ty = radarSVG.center + (radarSVG.r + textPad) * Math.sin(a.angle);
                const anchor = Math.abs(Math.cos(a.angle)) < 0.1 ? 'middle' : Math.cos(a.angle) > 0 ? 'start' : 'end';
                
                return (
                  <text
                    key={idx}
                    x={tx}
                    y={ty + 4}
                    fill={radarActiveNode === idx ? 'var(--color-primary)' : 'var(--color-text-muted)'}
                    fontSize="9"
                    fontWeight="700"
                    textAnchor={anchor}
                    style={{ transition: 'color 0.15s' }}
                  >
                    {a.subject}
                  </text>
                );
              })}
            </svg>

            {/* Radar Tooltip */}
            {radarActiveNode !== null && (
              <div 
                style={{
                  position: 'absolute',
                  top: Math.max(0, radarSVG.axes[radarActiveNode].valY - 30),
                  left: Math.max(0, radarSVG.axes[radarActiveNode].valX - 45),
                  background: 'var(--color-surface-2)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 6,
                  padding: '4px 8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                  zIndex: 10,
                  pointerEvents: 'none',
                  fontSize: 10,
                  textAlign: 'center'
                }}
              >
                <div style={{ fontWeight: 800, color: 'var(--color-text)' }}>
                  {radarMetrics[radarActiveNode].value.toFixed(0)}%
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Split Row */}
      <div className="dashboard-main-split" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 24 }}>
        
        {/* Left Column: Recent Quotes */}
        <div className="dashboard-recent-quotes-col" style={{ gridColumn: 'span 2' }}>
          <div className="card" style={{ height: '100%', margin: 0, background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 22px', borderBottom: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Activity size={18} color="var(--color-primary-muted)" />
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--color-text)' }}>Recent Quotations</h3>
              </div>
              <Link to="/quotes" style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 700, color: 'var(--color-primary-muted)', textDecoration: 'none' }}>
                View All <ArrowRight size={14} />
              </Link>
            </div>

            {loading ? (
              <div style={{ padding: '60px', textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading...</div>
            ) : recentQuotes.length === 0 ? (
              <div className="empty-state" style={{ padding: '60px 20px', border: 'none' }}>
                <div className="empty-state-icon" style={{ background: 'var(--color-surface-2)' }}><FileText size={28} /></div>
                <h3 style={{ marginBottom: 6, color: '#fff' }}>No quotations yet</h3>
                <p style={{ fontSize: 13, marginBottom: 20, maxWidth: 340, color: 'var(--color-text-muted)' }}>
                  Create your first quotation and start tracking your business pipeline.
                </p>
                <Link to="/quotes/new" className="btn btn-primary" style={{ border: 'none' }}>
                  <Plus size={15} /> Create Quotation
                </Link>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table" style={{ margin: 0 }}>
                  <thead>
                    <tr>
                      <th style={{ paddingLeft: 22 }}>Ref No.</th>
                      <th>Customer</th>
                      <th>Date</th>
                      <th style={{ textAlign: 'right' }}>Amount</th>
                      <th style={{ paddingRight: 22, textAlign: 'right' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentQuotes.map(q => (
                      <tr 
                        key={q.id} 
                        style={{ cursor: 'pointer', transition: 'background 0.2s' }} 
                        onClick={() => navigate(`/quotes/${q.id}`)}
                      >
                        <td style={{ paddingLeft: 22 }}>
                          <span style={{ fontWeight: 800, color: 'var(--color-primary-muted)', fontSize: 13 }}>{q.ref_no}</span>
                        </td>
                        <td style={{ color: 'var(--color-text)', fontWeight: 700 }}>{q.client_name || '—'}</td>
                        <td style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>{q.quote_date || '—'}</td>
                        <td style={{ textAlign: 'right', fontWeight: 800, color: 'var(--color-text)' }}>
                          ₹{Math.round(q.gross_total || 0).toLocaleString('en-IN')}
                        </td>
                        <td style={{ paddingRight: 22, textAlign: 'right' }}>
                          <span className={STATUS_BADGE[q.status] || 'badge badge-draft'}>{q.status || 'Draft'}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Quick Actions & Recent Clients */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          {/* Quick Actions */}
          <div className="card" style={{ margin: 0, background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
            <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Zap size={18} color="#f59e0b" />
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--color-text)' }}>Quick Actions</h3>
            </div>
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Link to="/quotes/new" className="btn" style={{ width: '100%', justifyContent: 'flex-start', background: 'var(--color-surface-2)', color: 'var(--color-text)', border: '1px solid var(--color-border)', padding: '12px 16px', fontSize: 13, fontWeight: 700 }}>
                <FilePlus size={16} color="var(--color-primary-muted)" /> Create New Quotation
              </Link>
              <Link to="/clients" className="btn" style={{ width: '100%', justifyContent: 'flex-start', background: 'var(--color-surface-2)', color: 'var(--color-text)', border: '1px solid var(--color-border)', padding: '12px 16px', fontSize: 13, fontWeight: 700 }}>
                <Users size={16} color="#8b5cf6" /> CRM Customer Database
              </Link>
              <Link to="/products" className="btn" style={{ width: '100%', justifyContent: 'flex-start', background: 'var(--color-surface-2)', color: 'var(--color-text)', border: '1px solid var(--color-border)', padding: '12px 16px', fontSize: 13, fontWeight: 700 }}>
                <Package size={16} color="#f59e0b" /> Manage Item Catalog
              </Link>
            </div>
          </div>

          {/* Recent Customers */}
          <div className="card" style={{ margin: 0, flex: 1, background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
            <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Users size={18} color="#8b5cf6" />
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--color-text)' }}>Recent Customers</h3>
            </div>
            <div style={{ padding: '10px 22px' }}>
              {loading ? (
                <div style={{ padding: 20, textAlign: 'center', color: 'var(--color-text-muted)' }}>Loading...</div>
              ) : recentClients.length === 0 ? (
                <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>No customers added yet</div>
              ) : (
                recentClients.map((c, idx) => (
                  <div 
                    key={c.id} 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 12, 
                      padding: '12px 0', 
                      borderBottom: idx === recentClients.length - 1 ? 'none' : '1px solid var(--color-border)',
                      cursor: 'pointer' 
                    }}
                    onClick={() => navigate(`/clients/${c.id}`)}
                  >
                    <div style={{ 
                      width: 36, 
                      height: 36, 
                      borderRadius: 10, 
                      background: AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length], 
                      color: '#fff', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      fontWeight: 800, 
                      fontSize: 14,
                      fontFamily: 'Outfit, sans-serif'
                    }}>
                      {(c.company || c.name || '?')[0].toUpperCase()}
                    </div>
                    <div style={{ overflow: 'hidden', flex: 1 }}>
                      <div style={{ fontWeight: 700, color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 13.5 }}>
                        {c.company || c.name}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
                        {c.city ? `${c.city}, ${c.state_name || ''}` : c.email || 'No email registered'}
                      </div>
                    </div>
                    <ChevronRight size={14} color="var(--color-text-xmuted)" />
                  </div>
                ))
              )}
              {!loading && recentClients.length > 0 && (
                <Link to="/clients" style={{ display: 'block', textAlign: 'center', padding: '14px 0 4px', fontSize: 13, fontWeight: 700, color: 'var(--color-primary-muted)', textDecoration: 'none' }}>
                  View All Customers CRM
                </Link>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
