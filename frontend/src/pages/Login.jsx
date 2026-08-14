import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/client';
import useAuthStore from '../store/authStore';
import useThemeStore from '../store/themeStore';
import toast from 'react-hot-toast';
import { User, Key, ArrowRight, CheckSquare, Square, Moon, Sun } from 'lucide-react';

export default function Login() {
  const { darkMode, toggleDarkMode } = useThemeStore();
  const [isLogin, setIsLogin] = useState(true);
  const [rememberMe, setRememberMe] = useState(false);
  
  // Login State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // Register State
  const [regKey, setRegKey] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const loginFn = useAuthStore(state => state.login);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.login({ username, password });
      loginFn(res.data.access_token, res.data.role);
      navigate('/');
    } catch (err) {
      if (err.response?.data?.detail === 'KEY_EXPIRED') {
        toast.error('Your access key has expired.');
        navigate('/key-expired');
      } else {
        toast.error('Invalid username or password');
      }
    }
    setLoading(false);
  };
  
  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.register({ 
        activation_key: regKey, 
        username: regUsername, 
        password: regPassword 
      });
      toast.success('Registration successful! You can now log in.');
      setIsLogin(true);
      setUsername(regUsername);
      setPassword('');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid Activation Key or Username already taken');
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: darkMode ? '#0a0d14' : '#f1f5f9',
      backgroundImage: darkMode 
        ? 'radial-gradient(circle at top center, rgba(79, 70, 229, 0.15) 0%, transparent 60%)'
        : 'radial-gradient(circle at top center, rgba(79, 70, 229, 0.08) 0%, transparent 60%)',
      padding: 24,
      position: 'relative'
    }}>
      {/* Theme Toggle Button */}
      <button 
        onClick={toggleDarkMode}
        style={{
          position: 'absolute', top: 24, right: 24,
          background: darkMode ? 'rgba(255,255,255,0.05)' : 'white',
          border: darkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid #e2e8f0',
          color: darkMode ? '#f8fafc' : '#0f172a',
          width: 44, height: 44, borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', transition: 'all 0.2s ease',
          boxShadow: darkMode ? 'none' : '0 4px 6px rgba(0,0,0,0.05)'
        }}
      >
        {darkMode ? <Sun size={20} /> : <Moon size={20} />}
      </button>

      <div style={{
        width: '100%',
        maxWidth: 900,
        display: 'flex',
        background: darkMode ? '#11131a' : '#ffffff',
        borderRadius: 24,
        overflow: 'hidden',
        boxShadow: darkMode ? '0 24px 60px rgba(0,0,0,0.4)' : '0 24px 60px rgba(0,0,0,0.08)',
        border: darkMode ? '1px solid rgba(255,255,255,0.05)' : '1px solid #e2e8f0',
        minHeight: 500
      }} className="login-card">
        
        {/* Left Panel - Branding */}
        <div style={{
          flex: 1,
          background: 'linear-gradient(145deg, #3730a3, #4f46e5)',
          padding: '40px',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Decorative circles */}
          <div style={{
            position: 'absolute', top: -50, right: -50,
            width: 200, height: 200, borderRadius: '50%',
            background: 'rgba(255,255,255,0.05)'
          }} />
          <div style={{
            position: 'absolute', bottom: 50, left: -50,
            width: 300, height: 300, borderRadius: '50%',
            background: 'rgba(255,255,255,0.03)'
          }} />

          {/* Logo & Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 'auto', position: 'relative', zIndex: 1 }}>
            <div style={{
              background: 'white', padding: 8, borderRadius: 12,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <img src="/favicon.svg" alt="Logo" style={{ width: 24, height: 24 }} />
            </div>
            <div>
              <div style={{ color: 'white', fontWeight: 800, fontSize: 16 }}>Vedavakya</div>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: 700, letterSpacing: 1 }}>SMART QUOTATION SYSTEM</div>
            </div>
          </div>

          <div style={{ position: 'relative', zIndex: 1, marginTop: 40 }}>
            <div style={{ 
              display: 'inline-block', padding: '4px 12px', background: 'rgba(0,0,0,0.2)', 
              borderRadius: 20, color: '#a7f3d0', fontSize: 11, fontWeight: 700, marginBottom: 20,
              display: 'flex', alignItems: 'center', gap: 6, width: 'fit-content'
            }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} />
              SYSTEM ACTIVE
            </div>
            <h1 style={{ color: 'white', fontSize: 36, fontWeight: 800, lineHeight: 1.1, margin: '0 0 16px', letterSpacing: '-0.02em' }}>
              Professional<br />Quotation Builder
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14, lineHeight: 1.6, margin: 0, maxWidth: 300 }}>
              Professional document generation and quoting platform for Vedavakya enterprise.
            </p>
          </div>

          <div style={{ 
            display: 'flex', gap: 32, marginTop: 'auto', paddingTop: 40, position: 'relative', zIndex: 1,
            borderTop: '1px solid rgba(255,255,255,0.1)', flexWrap: 'wrap'
          }}>
            <div>
              <div style={{ color: 'white', fontSize: 20, fontWeight: 800 }}>10x</div>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>Faster Drafting</div>
            </div>
            <div>
              <div style={{ color: 'white', fontSize: 20, fontWeight: 800 }}>99.99%</div>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>Accuracy</div>
            </div>
            <div>
              <div style={{ color: 'white', fontSize: 20, fontWeight: 800 }}>1-Click</div>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11 }}>Instant PDFs</div>
            </div>
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div style={{
          flex: 1,
          padding: '48px 40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          background: darkMode ? '#11131a' : '#ffffff'
        }}>
          
          <div style={{ marginBottom: 32 }}>
            <h2 style={{ color: darkMode ? 'white' : '#0f172a', fontSize: 24, fontWeight: 700, margin: '0 0 6px' }}>
              Welcome back
            </h2>
            <p style={{ color: darkMode ? '#8b949e' : '#64748b', fontSize: 14, margin: 0 }}>
              Sign in to your account to continue.
            </p>
          </div>

          {/* Form */}
          {isLogin ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label style={{ display: 'block', color: darkMode ? 'white' : '#0f172a', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
                  Login ID
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={16} color={darkMode ? "#8b949e" : "#64748b"} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                  <input 
                    type="text" 
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="Username"
                    style={{
                      width: '100%', padding: '12px 16px 12px 40px', borderRadius: 8,
                      border: darkMode ? '1px solid #2d313f' : '1px solid #e2e8f0', 
                      background: darkMode ? '#1a1c27' : '#f8fafc', 
                      color: darkMode ? 'white' : '#0f172a',
                      fontSize: 14, outline: 'none', transition: 'border 0.2s', boxSizing: 'border-box'
                    }}
                    onFocus={e => e.target.style.borderColor = '#6366f1'}
                    onBlur={e => e.target.style.borderColor = darkMode ? '#2d313f' : '#e2e8f0'}
                    required
                  />
                </div>
              </div>
              
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label style={{ color: darkMode ? 'white' : '#0f172a', fontSize: 13, fontWeight: 600 }}>Password</label>
                </div>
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
                    onFocus={e => e.target.style.borderColor = '#6366f1'}
                    onBlur={e => e.target.style.borderColor = darkMode ? '#2d313f' : '#e2e8f0'}
                    required
                  />
                </div>
              </div>

              <div 
                onClick={() => setRememberMe(!rememberMe)}
                style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginTop: -4 }}
              >
                {rememberMe ? <CheckSquare size={16} color="#6366f1" /> : <Square size={16} color={darkMode ? "#8b949e" : "#64748b"} />}
                <span style={{ color: darkMode ? '#8b949e' : '#64748b', fontSize: 13 }}>Remember me</span>
              </div>
              
              <button 
                type="submit" 
                disabled={loading || !username || !password}
                style={{
                  width: '100%', padding: '14px', borderRadius: 8, border: 'none',
                  background: '#6366f1', color: 'white', fontSize: 15, fontWeight: 600,
                  cursor: (loading || !username || !password) ? 'not-allowed' : 'pointer',
                  marginTop: 8, opacity: (loading || !username || !password) ? 0.7 : 1,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  transition: 'background 0.2s'
                }}
                onMouseEnter={e => { if (!loading && username && password) e.target.style.background = '#4f46e5' }}
                onMouseLeave={e => { if (!loading && username && password) e.target.style.background = '#6366f1' }}
              >
                {loading ? 'Signing In...' : 'Sign In'} <ArrowRight size={16} />
              </button>

              <div style={{ textAlign: 'center', marginTop: 16 }}>
                <span style={{ color: darkMode ? '#8b949e' : '#64748b', fontSize: 13 }}>Got an Activation Key? </span>
                <span 
                  onClick={() => setIsLogin(false)}
                  style={{ color: '#6366f1', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                >
                  Register here
                </span>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label style={{ display: 'block', color: darkMode ? 'white' : '#0f172a', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
                  Activation Key
                </label>
                <input 
                  type="text" 
                  value={regKey}
                  onChange={e => setRegKey(e.target.value.toUpperCase())}
                  placeholder="VEDA-XXXX-XXXX"
                  style={{
                    width: '100%', padding: '12px 16px', borderRadius: 8,
                    border: '1px dashed #6366f1', 
                    background: darkMode ? '#1a1c27' : '#f8fafc', 
                    color: '#6366f1',
                    fontSize: 14, fontWeight: 600, outline: 'none', transition: 'border 0.2s', boxSizing: 'border-box'
                  }}
                  onFocus={e => e.target.style.borderColor = '#818cf8'}
                  onBlur={e => e.target.style.borderColor = '#6366f1'}
                  required
                />
              </div>
              
              <div>
                <label style={{ display: 'block', color: darkMode ? 'white' : '#0f172a', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
                  Choose Username
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={16} color={darkMode ? "#8b949e" : "#64748b"} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                  <input 
                    type="text" 
                    value={regUsername}
                    onChange={e => setRegUsername(e.target.value)}
                    placeholder="Username"
                    style={{
                      width: '100%', padding: '12px 16px 12px 40px', borderRadius: 8,
                      border: darkMode ? '1px solid #2d313f' : '1px solid #e2e8f0', 
                      background: darkMode ? '#1a1c27' : '#f8fafc', 
                      color: darkMode ? 'white' : '#0f172a',
                      fontSize: 14, outline: 'none', transition: 'border 0.2s', boxSizing: 'border-box'
                    }}
                    onFocus={e => e.target.style.borderColor = '#6366f1'}
                    onBlur={e => e.target.style.borderColor = darkMode ? '#2d313f' : '#e2e8f0'}
                    required
                  />
                </div>
              </div>
              
              <div>
                <label style={{ display: 'block', color: darkMode ? 'white' : '#0f172a', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
                  Choose Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Key size={16} color={darkMode ? "#8b949e" : "#64748b"} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                  <input 
                    type="password" 
                    value={regPassword}
                    onChange={e => setRegPassword(e.target.value)}
                    placeholder="••••••••"
                    style={{
                      width: '100%', padding: '12px 16px 12px 40px', borderRadius: 8,
                      border: darkMode ? '1px solid #2d313f' : '1px solid #e2e8f0', 
                      background: darkMode ? '#1a1c27' : '#f8fafc', 
                      color: darkMode ? 'white' : '#0f172a',
                      fontSize: 14, outline: 'none', transition: 'border 0.2s', boxSizing: 'border-box'
                    }}
                    onFocus={e => e.target.style.borderColor = '#6366f1'}
                    onBlur={e => e.target.style.borderColor = darkMode ? '#2d313f' : '#e2e8f0'}
                    required
                  />
                </div>
              </div>
              
              <button 
                type="submit" 
                disabled={loading || !regKey || !regUsername || !regPassword}
                style={{
                  width: '100%', padding: '14px', borderRadius: 8, border: 'none',
                  background: '#10b981', color: 'white', fontSize: 15, fontWeight: 600,
                  cursor: (loading || !regKey || !regUsername || !regPassword) ? 'not-allowed' : 'pointer',
                  marginTop: 8, opacity: (loading || !regKey || !regUsername || !regPassword) ? 0.7 : 1,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  transition: 'background 0.2s'
                }}
              >
                {loading ? 'Creating...' : 'Register Account'} <ArrowRight size={16} />
              </button>

              <div style={{ textAlign: 'center', marginTop: 16 }}>
                <span style={{ color: darkMode ? '#8b949e' : '#64748b', fontSize: 13 }}>Already have an account? </span>
                <span 
                  onClick={() => setIsLogin(true)}
                  style={{ color: '#10b981', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                >
                  Sign In
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
