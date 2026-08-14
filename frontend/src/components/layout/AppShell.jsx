/**
 * AppShell — main layout wrapper with mobile bottom nav
 */
import { Outlet, NavLink } from 'react-router-dom';
import Sidebar from './Sidebar';
import { LayoutDashboard, FileText, Users, Package, Settings } from 'lucide-react';
import useThemeStore from '../../store/themeStore';

const bottomNavItems = [
  { path: '/',         icon: LayoutDashboard, label: 'Home'       },
  { path: '/quotes',   icon: FileText,         label: 'Quotes'     },
  { path: '/clients',  icon: Users,            label: 'Customers'  },
  { path: '/products', icon: Package,          label: 'Items'      },
  { path: '/settings', icon: Settings,         label: 'Settings'   },
];

export default function AppShell() {
  const { darkMode } = useThemeStore();

  return (
    <div style={{ display: 'flex', width: '100%', minHeight: '100vh', background: 'var(--color-bg)' }}>
      <Sidebar />
      <main className="app-main-content" style={{ flex: 1, overflowX: 'hidden', overflowY: 'auto', minWidth: 0 }}>
        <style>{`
          @media (min-width: 768px) {
            .app-main-content {
              margin-left: 244px !important;
            }
          }
          /* Hide bottom nav on desktop */
          .mobile-bottom-nav { display: none; }
        `}</style>
        <div style={{
          width: '100%',
          padding: '28px 32px',
          paddingTop: 'max(64px, 28px)',
          boxSizing: 'border-box',
        }}>
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav" style={{
        background: darkMode ? 'rgba(17,19,26,0.96)' : 'rgba(255,255,255,0.96)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderTop: darkMode ? '1px solid rgba(255,255,255,0.07)' : '1px solid #e2e8f0',
      }}>
        {bottomNavItems.map(({ path, icon: Icon, label }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
              gap: 3,
              textDecoration: 'none',
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: isActive
                ? 'var(--color-primary)'
                : (darkMode ? '#64748b' : '#94a3b8'),
              transition: 'color 0.15s',
              position: 'relative',
            })}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span style={{
                    position: 'absolute',
                    top: 0,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 32,
                    height: 2,
                    borderRadius: '0 0 2px 2px',
                    background: 'var(--color-primary)',
                  }} />
                )}
                <span style={{
                  width: 36, height: 28,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  borderRadius: 10,
                  background: isActive ? 'var(--color-primary-light)' : 'transparent',
                  transition: 'background 0.15s',
                }}>
                  <Icon size={17} strokeWidth={isActive ? 2.5 : 2} />
                </span>
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
