import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/client';
import toast from 'react-hot-toast';
import { Key, ShieldAlert } from 'lucide-react';

export default function Activation() {
  const [key, setKey] = useState('');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleActivate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.activate(key, username, password);
      toast.success('Software activated successfully!');
      setTimeout(() => navigate('/login'), 1000);
    } catch (err) {
      toast.error('Invalid activation key');
    }
    setLoading(false);
  };

  return (
    <div style={{
      width: '100%',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#0a0b10',
      backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 0)',
      backgroundSize: '40px 40px',
      backgroundPosition: '-19px -19px',
      padding: 20,
      fontFamily: "'Inter', sans-serif"
    }}>
      <div style={{
        width: '100%',
        maxWidth: 480,
        background: '#13151f',
        borderRadius: 20,
        boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
        border: '1px solid rgba(255,255,255,0.05)',
        overflow: 'hidden'
      }}>
        {/* Top Accent line */}
        <div style={{ height: 4, background: 'linear-gradient(90deg, #10b981 0%, #059669 100%)' }} />
        
        <div style={{ padding: '40px 48px', textAlign: 'center', color: 'white' }}>
          
          <div style={{ 
            width: 72, 
            height: 72, 
            background: 'rgba(16, 185, 129, 0.1)', 
            borderRadius: '50%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            margin: '0 auto 24px auto',
            border: '1px solid rgba(16, 185, 129, 0.2)'
          }}>
            <ShieldAlert size={32} color="#10b981" />
          </div>
          
          <h1 style={{ fontSize: 26, fontWeight: 800, margin: '0 0 12px 0', letterSpacing: '-0.5px' }}>
            System Locked
          </h1>
          <p style={{ color: '#8b949e', fontSize: 14, margin: '0 0 36px 0', lineHeight: 1.6 }}>
            This installation of the Vedavakya Quotation Engine requires a valid license key to proceed.
          </p>

          <form onSubmit={handleActivate} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div>
              <div style={{ position: 'relative' }}>
                <Key size={18} color="#6b7280" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                <input 
                  type="text" 
                  value={key}
                  onChange={e => setKey(e.target.value.toUpperCase())}
                  placeholder="ENTER LICENSE KEY"
                  style={{
                    width: '100%',
                    padding: '16px 16px 16px 44px',
                    borderRadius: 10,
                    border: '1px solid #2d313f',
                    background: '#1a1c27',
                    color: '#10b981',
                    fontSize: 16,
                    letterSpacing: 2,
                    fontWeight: 600,
                    fontFamily: 'monospace',
                    outline: 'none',
                    transition: 'border 0.2s',
                    boxSizing: 'border-box'
                  }}
                  onFocus={e => e.target.style.borderColor = '#10b981'}
                  onBlur={e => e.target.style.borderColor = '#2d313f'}
                  required
                />
              </div>
            </div>

            <div>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Create Username (e.g. admin)"
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    borderRadius: 10,
                    border: '1px solid #2d313f',
                    background: '#1a1c27',
                    color: 'white',
                    fontSize: 15,
                    outline: 'none',
                    transition: 'border 0.2s',
                    boxSizing: 'border-box'
                  }}
                  onFocus={e => e.target.style.borderColor = '#10b981'}
                  onBlur={e => e.target.style.borderColor = '#2d313f'}
                  required
                />
              </div>
            </div>

            <div>
              <div style={{ position: 'relative' }}>
                <input 
                  type="password" 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Create Secure Password"
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    borderRadius: 10,
                    border: '1px solid #2d313f',
                    background: '#1a1c27',
                    color: 'white',
                    fontSize: 15,
                    outline: 'none',
                    transition: 'border 0.2s',
                    boxSizing: 'border-box'
                  }}
                  onFocus={e => e.target.style.borderColor = '#10b981'}
                  onBlur={e => e.target.style.borderColor = '#2d313f'}
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading || !key || !username || !password}
              style={{
                width: '100%',
                padding: '16px',
                background: '#10b981',
                color: '#fff',
                border: 'none',
                borderRadius: 10,
                fontSize: 15,
                fontWeight: 700,
                cursor: loading || !key ? 'not-allowed' : 'pointer',
                opacity: loading || !key ? 0.5 : 1,
                boxShadow: loading || !key ? 'none' : '0 8px 20px rgba(16, 185, 129, 0.25)',
                transition: 'background 0.2s, opacity 0.2s'
              }}
              onMouseEnter={e => { if (!loading && key && username && password) e.target.style.background = '#059669' }}
              onMouseLeave={e => { if (!loading && key && username && password) e.target.style.background = '#10b981' }}
            >
              {loading ? 'Activating & Saving...' : 'Activate & Create User'}
            </button>
          </form>
          
          <div style={{ marginTop: 24, fontSize: 12, color: '#6b7280' }}>
            Need a license key? Contact your system administrator.
          </div>
        </div>
      </div>
    </div>
  );
}
