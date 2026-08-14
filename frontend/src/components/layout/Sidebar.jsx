/**
 * Sidebar — Premium Navigation & Branding for Vedavakya
 */
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Users, Package,
  Settings, Plus, Menu, X, ChevronRight, Moon, Sun, UserPlus, LogOut, CheckSquare
} from 'lucide-react';
import { useState } from 'react';
import useThemeStore from '../../store/themeStore';
import useAuthStore from '../../store/authStore';

const navItems = [
  { path: '/',          icon: LayoutDashboard, label: 'Dashboard',  color: '#60a5fa' },
  { path: '/quotes',    icon: FileText,         label: 'Quotations', color: '#34d399' },
  { path: '/clients',   icon: Users,            label: 'Customers',  color: '#a78bfa' },
  { path: '/products',  icon: Package,          label: 'Item Master',color: '#fb923c' },
  { path: '/settings',  icon: Settings,         label: 'Settings',   color: '#94a3b8' },
];

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const { darkMode, toggleDarkMode, themeKey } = useThemeStore();
  const { logout, role } = useAuthStore();

  return (
    <>
      {/* ── Mobile top bar ─────────────────────────────── */}
      <div
        className="md:hidden fixed top-0 left-0 right-0 h-14 z-40 flex items-center px-4 justify-between"
        style={{
          background: darkMode
            ? 'linear-gradient(90deg, #0f172a 0%, #1e293b 100%)'
            : 'linear-gradient(90deg, #ffffff 0%, #f8fafc 100%)',
          borderBottom: darkMode
            ? '1px solid rgba(255,255,255,0.06)'
            : '1px solid var(--color-border)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => setOpen(true)}
            className="btn-icon"
            style={{
              background: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
              borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'var(--color-border)',
              color: darkMode ? '#fff' : 'var(--color-text)'
            }}
          >
            <Menu size={18} />
          </button>

          <NavLink
            to="/"
            style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}
          >
            <img src="/favicon.svg" alt="Vedavakya Logo" style={{ width: 28, height: 28 }} />
            <span
              key={themeKey}
              className="brand-text-gradient"
              style={{ fontWeight: 700, fontSize: 15 }}
            >Vedavakya</span>
          </NavLink>
        </div>

        <button
          onClick={toggleDarkMode}
          className="btn-icon"
          style={{
            background: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
            borderColor: darkMode ? 'rgba(255,255,255,0.1)' : 'var(--color-border)',
            color: darkMode ? '#94a3b8' : 'var(--color-text-muted)'
          }}
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

      {/* ── Mobile overlay ─────────────────────────────── */}
      {open && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          style={{ background: 'var(--color-overlay)' }}
          onClick={() => setOpen(false)}
        />
      )}

      {/* ── Sidebar panel ──────────────────────────────── */}
      <aside
        className="md:static md:translate-x-0"
        style={{
          position: 'fixed',
          top: 0, left: 0,
          height: '100%',
          width: 244,
          background: darkMode
            ? 'linear-gradient(180deg, #0f172a 0%, #161e35 100%)'
            : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
          borderRight: darkMode
            ? '1px solid rgba(255,255,255,0.06)'
            : '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 51,
          transform: open ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        {/* Brand header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 18px', height: 64,
          borderBottom: darkMode
            ? '1px solid rgba(255,255,255,0.06)'
            : '1px solid var(--color-border)',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img src="/favicon.svg" alt="Vedavakya Logo" style={{ width: 38, height: 38, filter: 'drop-shadow(0 4px 12px var(--color-primary-light))' }} />
            <div>
              <div
                key={themeKey}
                className="brand-text-gradient"
                style={{ fontWeight: 800, fontSize: 18, lineHeight: 1.1 }}
              >Vedavakya</div>
              <div style={{ fontSize: 10, color: darkMode ? '#475569' : 'var(--color-text-muted)', fontWeight: 600, marginTop: 2 }}>
                Quotation Software
              </div>
            </div>
          </div>
        </div>

        {/* CTA – New Quotation */}
        <div style={{ padding: '16px 16px 8px' }}>
          <NavLink
            to="/quotes/new"
            onClick={() => setOpen(false)}
            className="btn"
            style={{
              width: '100%', justifyContent: 'center',
              borderRadius: 10, fontSize: 13, fontWeight: 700,
              background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))',
              color: '#fff', border: 'none',
              boxShadow: '0 4px 14px var(--color-primary-light)',
              height: 40,
            }}
          >
            <Plus size={16} /> New Quotation
          </NavLink>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, overflowY: 'auto', padding: '12px 10px' }}>
          <div style={{
            fontSize: 9, fontWeight: 800, textTransform: 'uppercase',
            letterSpacing: '0.08em', color: darkMode ? '#475569' : 'var(--color-text-xmuted)',
            padding: '0 12px', marginBottom: 8,
          }}>Main Menu</div>

          {navItems.map(({ path, icon: Icon, label, color }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '9px 12px', borderRadius: 10, marginBottom: 4,
                cursor: 'pointer', textDecoration: 'none',
                transition: 'all 0.2s ease',
                color: isActive
                  ? (darkMode ? '#fff' : 'var(--color-primary)')
                  : (darkMode ? '#94a3b8' : 'var(--color-text-muted)'),
                background: isActive
                  ? 'var(--color-primary-light)'
                  : 'transparent',
                border: isActive
                  ? '1.5px solid var(--color-primary)'
                  : '1px solid transparent',
              })}
              onMouseEnter={e => {
                if (!e.currentTarget.classList.contains('active')) {
                  e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.03)' : 'var(--color-surface-hover)';
                }
              }}
              onMouseLeave={e => {
                if (!e.currentTarget.classList.contains('active')) {
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              <div style={{
                background: darkMode ? 'rgba(255,255,255,0.05)' : `${color}15`,
                padding: 6, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Icon size={16} color={color} strokeWidth={2.5} />
              </div>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{label}</span>
            </NavLink>
          ))}
          
          {/* Approve Quotes – Admin & Super Admin only */}
          {(role === 'admin' || role === 'super_user') && (
            <NavLink
              to="/approve"
              onClick={() => setOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '9px 12px', borderRadius: 10, marginBottom: 4,
                cursor: 'pointer', textDecoration: 'none',
                transition: 'all 0.2s ease',
                color: isActive ? (darkMode ? '#fff' : 'var(--color-primary)') : (darkMode ? '#94a3b8' : 'var(--color-text-muted)'),
                background: isActive ? 'var(--color-primary-light)' : 'transparent',
                border: isActive ? '1.5px solid var(--color-primary)' : '1px solid transparent',
              })}
              onMouseEnter={e => { if (!e.currentTarget.classList.contains('active')) e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.03)' : 'var(--color-surface-hover)'; }}
              onMouseLeave={e => { if (!e.currentTarget.classList.contains('active')) e.currentTarget.style.background = 'transparent'; }}
            >
              <div style={{ background: darkMode ? 'rgba(255,255,255,0.05)' : '#10b98115', padding: 6, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckSquare size={16} color="#10b981" strokeWidth={2.5} />
              </div>
              <span style={{ fontSize: 13, fontWeight: 600 }}>Approve Quotes</span>
            </NavLink>
          )}

          {/* User Management – Super Admin only */}
          {role === 'super_user' && (
            <NavLink
              to="/users"
              onClick={() => setOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '9px 12px', borderRadius: 10, marginBottom: 4,
                cursor: 'pointer', textDecoration: 'none',
                transition: 'all 0.2s ease',
                color: isActive ? (darkMode ? '#fff' : 'var(--color-primary)') : (darkMode ? '#94a3b8' : 'var(--color-text-muted)'),
                background: isActive ? 'var(--color-primary-light)' : 'transparent',
                border: isActive ? '1.5px solid var(--color-primary)' : '1px solid transparent',
              })}
              onMouseEnter={e => { if (!e.currentTarget.classList.contains('active')) e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.03)' : 'var(--color-surface-hover)'; }}
              onMouseLeave={e => { if (!e.currentTarget.classList.contains('active')) e.currentTarget.style.background = 'transparent'; }}
            >
              <div style={{ background: darkMode ? 'rgba(255,255,255,0.05)' : '#10b98115', padding: 6, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <UserPlus size={16} color="#f59e0b" strokeWidth={2.5} />
              </div>
              <span style={{ fontSize: 13, fontWeight: 600 }}>User Management</span>
            </NavLink>
          )}
        </nav>

        {/* Footer – theme toggle */}
        <div style={{
          padding: '10px 14px',
          borderTop: darkMode
            ? '1px solid rgba(255,255,255,0.06)'
            : '1px solid var(--color-border)',
          background: darkMode ? 'rgba(0,0,0,0.1)' : 'rgba(0,0,0,0.01)',
          flexShrink: 0,
        }}>
          <div
            onClick={logout}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '8px 10px', borderRadius: 8,
              cursor: 'pointer', color: '#f43f5e',
              transition: 'all 0.2s', marginBottom: 4,
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = darkMode ? 'rgba(244, 63, 94, 0.1)' : 'rgba(244, 63, 94, 0.05)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <LogOut size={15} />
              <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Log Out</span>
            </div>
          </div>

          <div
            onClick={toggleDarkMode}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '8px 10px', borderRadius: 8,
              cursor: 'pointer', color: darkMode ? '#94a3b8' : 'var(--color-text-muted)',
              transition: 'all 0.2s', marginBottom: 8,
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';
              e.currentTarget.style.color = darkMode ? '#fff' : 'var(--color-text)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = darkMode ? '#94a3b8' : 'var(--color-text-muted)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
              <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>
                {darkMode ? 'Light Mode' : 'Dark Mode'}
              </span>
            </div>
          </div>

          <div style={{ padding: '4px 6px' }}>
            <div style={{
              fontSize: 11,
              fontFamily: 'Inter, sans-serif',
              color: darkMode ? '#475569' : 'var(--color-text-muted)',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span style={{ color: 'var(--color-primary)' }}>●</span> Powered by Vedavakya
            </div>
            <div style={{ fontSize: 9, color: darkMode ? '#475569' : 'var(--color-text-xmuted)', marginTop: 2 }}>Business Quotation Suite v1.5</div>
          </div>
        </div>
      </aside>

      {/* Desktop always-visible sidebar */}
      <style>{`
        @media (min-width: 768px) {
          aside { position: fixed !important; transform: none !important; height: 100vh !important; }
        }
      `}</style>
    </>
  );
}
