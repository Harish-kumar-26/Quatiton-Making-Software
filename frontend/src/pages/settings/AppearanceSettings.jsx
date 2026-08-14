import React, { useState } from 'react';
import { Check, Sun, Moon, Sparkles, Paintbrush, Paintbrush2, Type } from 'lucide-react';
import useThemeStore from '../../store/themeStore';

const THEMES = [
  { id: 'royal', name: 'Royal Blue', color: '#2563eb', desc: 'Premium, trustworthy, default professional corporate feel.' },
  { id: 'emerald', name: 'Emerald Green', color: '#10b981', desc: 'Eco, modern, fresh creative energy.' },
  { id: 'violet', name: 'Amethyst Violet', color: '#8b5cf6', desc: 'Luxurious, innovative, artistic vibes.' },
  { id: 'amber', name: 'Sunset Amber', color: '#f59e0b', desc: 'Warm, high-energy, vibrant sunbeams.' },
  { id: 'rose', name: 'Rose Red', color: '#f43f5e', desc: 'Bold, passionate, ultra-modern dynamic highlight.' },
];

export default function AppearanceSettings() {
  const { accentColor, darkMode, setAccentColor, toggleDarkMode } = useThemeStore();

  const activeColorValue = THEMES.find(t => t.id === accentColor)?.color || '#2563eb';

  const FONTS = ['Inter', 'Outfit', 'Roboto', 'Poppins', 'DM Sans', 'Nunito', 'Helvetica'];

  const [branding, setBranding] = useState(() => {
    try { return JSON.parse(localStorage.getItem('veda_branding') || '{}'); } catch { return {}; }
  });

  const updateBranding = (key, value) => {
    const next = { ...branding, [key]: value };
    setBranding(next);
    localStorage.setItem('veda_branding', JSON.stringify(next));
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      
      {/* ── CARD 1: Appearance Mode (Light vs Dark) ── */}
      <div style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 12,
        padding: 24
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Sparkles size={18} color="var(--color-primary)" />
          <h2 style={{ fontSize: 16, fontWeight: 700 }}>Interface Theme</h2>
        </div>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginBottom: 20 }}>
          Choose between our default deep cosmic dark theme or a clean business light theme.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          
          {/* Dark Mode Option */}
          <div
            onClick={() => { if (!darkMode) toggleDarkMode(); }}
            style={{
              cursor: 'pointer',
              border: `2px solid ${darkMode ? 'var(--color-primary)' : 'var(--color-border)'}`,
              background: '#0b0f19',
              borderRadius: 10,
              padding: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'all 0.2s',
              boxShadow: darkMode ? `0 0 16px rgba(${parseInt(activeColorValue.slice(1,3), 16)}, ${parseInt(activeColorValue.slice(3,5), 16)}, ${parseInt(activeColorValue.slice(5,7), 16)}, 0.15)` : 'none'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.06)',
                display: 'flex', alignItems: 'center', justify: 'center', color: '#f9fafb'
              }}>
                <Moon size={18} style={{ margin: 'auto' }} />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#f9fafb' }}>Vedavakya Dark</div>
                <div style={{ fontSize: 11, color: '#9ca3af' }}>Deep slate navy interface</div>
              </div>
            </div>
            {darkMode && (
              <div style={{
                width: 20, height: 20, borderRadius: '50%', background: 'var(--color-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Check size={12} color="#fff" />
              </div>
            )}
          </div>

          {/* Light Mode Option */}
          <div
            onClick={() => { if (darkMode) toggleDarkMode(); }}
            style={{
              cursor: 'pointer',
              border: `2px solid ${!darkMode ? 'var(--color-primary)' : 'var(--color-border)'}`,
              background: '#ffffff',
              borderRadius: 10,
              padding: 16,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'all 0.2s',
              boxShadow: !darkMode ? `0 0 16px rgba(${parseInt(activeColorValue.slice(1,3), 16)}, ${parseInt(activeColorValue.slice(3,5), 16)}, ${parseInt(activeColorValue.slice(5,7), 16)}, 0.15)` : 'none'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%', background: 'rgba(15,23,42,0.06)',
                display: 'flex', alignItems: 'center', justify: 'center', color: '#0f172a'
              }}>
                <Sun size={18} style={{ margin: 'auto' }} />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#0f172a' }}>Classic Light</div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Clean high contrast theme</div>
              </div>
            </div>
            {!darkMode && (
              <div style={{
                width: 20, height: 20, borderRadius: '50%', background: 'var(--color-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Check size={12} color="#fff" />
              </div>
            )}
          </div>

        </div>
      </div>

      {/* ── CARD 2: Accent Swatches ── */}
      <div style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 12,
        padding: 24
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Paintbrush size={18} color="var(--color-primary)" />
          <h2 style={{ fontSize: 16, fontWeight: 700 }}>Accent Color Theme</h2>
        </div>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginBottom: 20 }}>
          Select a brand accent color. This color will be applied to buttons, menus, highlights, and your PDF template header grids.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {THEMES.map((theme) => {
            const isSelected = accentColor === theme.id;
            return (
              <div
                key={theme.id}
                onClick={() => setAccentColor(theme.id)}
                style={{
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '14px 18px',
                  borderRadius: 10,
                  border: `1.5px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-border)'}`,
                  background: isSelected ? 'var(--color-primary-light)' : 'var(--color-surface-2)',
                  transition: 'all 0.2s',
                }}
              >
                {/* Colored swatch */}
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', background: theme.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: `0 2px 8px ${theme.color}44`, flexShrink: 0
                }}>
                  {isSelected && <Check size={14} color="#fff" />}
                </div>

                {/* Theme Description */}
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--color-text)' }}>
                    {theme.name}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 2 }}>
                    {theme.desc}
                  </div>
                </div>

                {/* Pill label */}
                {isSelected && (
                  <div style={{
                    fontSize: 9.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em',
                    background: 'var(--color-primary)', color: '#fff', padding: '3px 8px', borderRadius: 99
                  }}>
                    Active
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── CARD 3: Preview Mockup ── */}
      <div style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 12,
        padding: 24
      }}>
        <h3 style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 12 }}>Live System Preview</h3>
        <div style={{
          background: 'var(--color-bg)',
          borderRadius: 8,
          border: '1px solid var(--color-border)',
          padding: 16,
          opacity: 0.95
        }}>
          {/* Miniature Shell preview */}
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ width: 80, borderRight: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ width: 14, height: 14, borderRadius: '50%', background: 'var(--color-primary)', marginBottom: 8 }}></div>
              <div style={{ width: 50, height: 8, borderRadius: 4, background: 'var(--color-primary-light)' }}></div>
              <div style={{ width: 40, height: 8, borderRadius: 4, background: 'var(--color-text-xmuted)' }}></div>
              <div style={{ width: 45, height: 8, borderRadius: 4, background: 'var(--color-text-xmuted)' }}></div>
            </div>
            
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ width: 60, height: 10, borderRadius: 4, background: 'var(--color-text)', fontWeight: 'bold' }}></div>
                <div style={{ width: 45, height: 16, borderRadius: 4, background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: 25, height: 4, background: '#fff', borderRadius: 2 }}></div>
                </div>
              </div>

              {/* Miniature table */}
              <div style={{ borderRadius: 6, border: '1px solid var(--color-border)', overflow: 'hidden' }}>
                <div style={{ height: 16, background: 'var(--color-primary)', display: 'flex', alignItems: 'center', padding: '0 8px', justifyBetween: 'space-between' }}>
                  <div style={{ width: 30, height: 4, background: '#fff', borderRadius: 2 }}></div>
                  <div style={{ width: 20, height: 4, background: '#fff', borderRadius: 2, marginLeft: 'auto' }}></div>
                </div>
                <div style={{ height: 16, background: 'var(--color-surface-2)', display: 'flex', alignItems: 'center', padding: '0 8px' }}>
                  <div style={{ width: 40, height: 4, background: 'var(--color-text-muted)', borderRadius: 2 }}></div>
                  <div style={{ width: 15, height: 4, background: 'var(--color-text-muted)', borderRadius: 2, marginLeft: 'auto' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>



    </div>
  );
}
