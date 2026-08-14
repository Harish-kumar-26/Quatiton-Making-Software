import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { Building, FileText, Hash, Palette, Sun, Database } from 'lucide-react';
import useAuthStore from '../../store/authStore';

export default function SettingsLayout() {
  const location = useLocation();
  const { role } = useAuthStore();

  const navs = [
    { name: 'Company Profile',   path: '/settings/company',  icon: Building },
    { name: 'Quote Defaults',    path: '/settings/defaults', icon: FileText },
    { name: 'Voucher Numbering', path: '/settings/sequence', icon: Hash },
    { name: 'Appearance',       path: '/settings/appearance', icon: Sun },
    { name: 'PDF Template',      path: '/settings/template', icon: Palette },
  ];

  if (['admin', 'super_user'].includes(role)) {
    navs.push({ name: 'Backup & Recovery', path: '/settings/backup', icon: Database });
  }

  return (
    <div className="animate-fade-in" style={{ paddingBottom: 60, display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Page Header */}
      <div className="page-header" style={{ marginBottom: 32 }}>
        <div>
          <h1>Settings</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginTop: 4 }}>
            Manage your company profile, quotation defaults, and system preferences.
          </p>
        </div>
      </div>

      <div className="settings-layout" style={{ display: 'flex', gap: 32, flex: 1, alignItems: 'flex-start' }}>
        
        {/* Settings Navigation */}
        <div className="settings-nav" style={{ width: 240, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navs.map(nav => {
            const Icon = nav.icon;
            const isActive = location.pathname === nav.path || (nav.path === '/settings/company' && location.pathname === '/settings');
            
            return (
              <NavLink
                key={nav.path}
                to={nav.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 16px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: 13.5,
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)',
                  background: isActive ? 'var(--color-primary-light)' : 'transparent',
                  textDecoration: 'none',
                  transition: 'all 0.15s'
                }}
              >
                <Icon size={18} />
                {nav.name}
              </NavLink>
            );
          })}
        </div>

        {/* Settings Content Area */}
        <div className="settings-content" style={{ flex: 1 }}>
          <Outlet />
        </div>

      </div>
    </div>
  );
}
