import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/client';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';
import { Key, User, ArrowRight, ShieldAlert } from 'lucide-react';
import useThemeStore from '../store/themeStore';

export default function KeyExpired() {
  const { darkMode } = useThemeStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [activationKey, setActivationKey] = useState('');
  const [loading, setLoading] = useState(false);
  const loginFn = useAuthStore(state => state.login);
  const navigate = useNavigate();

  const handleRenew = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.renewKey({ username, password, activation_key: activationKey });
      loginFn(res.data.access_token, res.data.role);
      toast.success('Access renewed successfully!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to renew access. Please check your credentials and key.');
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: darkMode ? '#0a0d14' : '#f1f5f9',
      backgroundImage: darkMode 
        ? 'radial-gradient(circle at top center, rgba(239, 68, 68, 0.15) 0%, transparent 60%)'
        : 'radial-gradient(circle at top center, rgba(239, 68, 68, 0.08) 0%, transparent 60%)',
      padding: 24,
    }}>
      <div style={{
        width: '100%', maxWidth: 450,
        background: darkMode ? '#11131a' : '#ffffff',
        borderRadius: 24, padding: '40px',
        boxShadow: darkMode ? '0 24px 60px rgba(0,0,0,0.4)' : '0 24px 60px rgba(0,0,0,0.08)',
        border: `1px solid ${darkMode ? 'rgba(239, 68, 68, 0.2)' : 'rgba(239, 68, 68, 0.3)'}`,
        textAlign: 'center'
      }}>
        
        <div style={{
          width: 64, height: 64, borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px'
        }}>
          <ShieldAlert size={32} color="#ef4444" />
        </div>
        
        <h2 style={{ color: darkMode ? 'white' : '#0f172a', fontSize: 24, fontWeight: 700, margin: '0 0 12px' }}>
          Access Expired
        </h2>
        <p style={{ color: darkMode ? '#8b949e' : '#64748b', fontSize: 14, margin: '0 0 32px' }}>
          Your activation key has expired. Please enter a new key to renew your access.
        </p>

        <form onSubmit={handleRenew} style={{ display: 'flex', flexDirection: 'column', gap: 20, textAlign: 'left' }}>
          
          <div>
            <label style={{ display: 'block', color: darkMode ? 'white' : '#0f172a', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
              New Activation Key
            </label>
            <div style={{ position: 'relative' }}>
               <Key size={16} color="#ef4444" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="text" 
                value={activationKey}
                onChange={e => setActivationKey(e.target.value.toUpperCase())}
                placeholder="VEDA-XXXX-XXXX"
                style={{
                  width: '100%', padding: '12px 16px 12px 40px', borderRadius: 8,
                  border: '1px dashed #ef4444', 
                  background: darkMode ? '#1a1c27' : '#f8fafc', 
                  color: '#ef4444',
                  fontSize: 14, fontWeight: 600, outline: 'none', transition: 'border 0.2s', boxSizing: 'border-box'
                }}
                required
              />
            </div>
          </div>
          
          <div>
            <label style={{ display: 'block', color: darkMode ? 'white' : '#0f172a', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
              Username
            </label>
            <div style={{ position: 'relative' }}>
              <User size={16} color={darkMode ? "#8b949e" : "#64748b"} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="text" 
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Your username"
                style={{
                  width: '100%', padding: '12px 16px 12px 40px', borderRadius: 8,
                  border: darkMode ? '1px solid #2d313f' : '1px solid #e2e8f0', 
                  background: darkMode ? '#1a1c27' : '#f8fafc', 
                  color: darkMode ? 'white' : '#0f172a',
                  fontSize: 14, outline: 'none', transition: 'border 0.2s', boxSizing: 'border-box'
                }}
                required
              />
            </div>
          </div>
          
          <div>
            <label style={{ display: 'block', color: darkMode ? 'white' : '#0f172a', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Key size={16} color={darkMode ? "#8b949e" : "#64748b"} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: '100%', padding: '12px 16px 12px 40px', borderRadius: 8,
                  border: darkMode ? '1px solid #2d313f' : '1px solid #e2e8f0', 
                  background: darkMode ? '#1a1c27' : '#f8fafc', 
                  color: darkMode ? 'white' : '#0f172a',
                  fontSize: 14, outline: 'none', transition: 'border 0.2s', boxSizing: 'border-box'
                }}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading || !activationKey || !username || !password}
            style={{
              width: '100%', padding: '14px', borderRadius: 8, border: 'none',
              background: '#ef4444', color: 'white', fontSize: 15, fontWeight: 600,
              cursor: (loading || !activationKey || !username || !password) ? 'not-allowed' : 'pointer',
              marginTop: 8, opacity: (loading || !activationKey || !username || !password) ? 0.7 : 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              transition: 'background 0.2s'
            }}
          >
            {loading ? 'Renewing...' : 'Renew Access'} <ArrowRight size={16} />
          </button>
          
           <div style={{ textAlign: 'center', marginTop: 16 }}>
             <span 
               onClick={() => navigate('/login')}
               style={{ color: '#6366f1', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
             >
               Back to Login
             </span>
           </div>

        </form>
      </div>
    </div>
  );
}
