import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';
import { useTheme } from '../context/ThemeContext';
import { translations, getDashboardPath } from '../utils/constants';
import {
  Menu, X, Sun, Moon, Globe, Bell, LogOut, User, Droplets, ChevronDown,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { fetchNotifications } from '../store/notificationSlice';
import { connectSocket, disconnectSocket } from '../services/socket';

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropAnimating, setDropAnimating] = useState(false);
  const { user, token } = useSelector((state) => state.auth);
  const { items, unreadCount } = useSelector((state) => state.notifications);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { darkMode, toggleDarkMode, language, setLanguage } = useTheme();
  const t = translations[language];
  const location = useLocation();

  useEffect(() => {
    if (user?._id && token) {
      dispatch(fetchNotifications());
      connectSocket(user._id);
    }
    return () => disconnectSocket();
  }, [user?._id, token, dispatch]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Animate drop logo on mount
  useEffect(() => {
    setDropAnimating(true);
    const t = setTimeout(() => setDropAnimating(false), 2000);
    return () => clearTimeout(t);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    disconnectSocket();
    navigate('/');
  };

  // Return profile path based on role
  const getProfilePath = (role) => {
    const paths = {
      donor: '/donor/profile',
      patient: '/patient/profile',
      hospital: '/hospital/profile',
      bloodbank: '/bloodbank/profile',
      admin: '/admin/dashboard',
    };
    return paths[role] || '/';
  };

  const navLinks = user
    ? [{ to: getDashboardPath(user.role), label: t.dashboard }]
    : [
        { to: '/', label: t.home },
        { to: '/about', label: t.about },
        { to: '/blood-groups', label: t.bloodGroups },
        { to: '/contact', label: t.contact },
      ];

  const isHome = location.pathname === '/';

  return (
    <nav
      className="sticky top-0 z-50 transition-all duration-500"
      style={{
        background: scrolled
          ? (darkMode ? 'rgba(10,11,15,0.92)' : 'rgba(255,255,255,0.92)')
          : isHome
          ? 'transparent'
          : (darkMode ? 'rgba(10,11,15,0.85)' : 'rgba(255,255,255,0.85)'),
        backdropFilter: scrolled || !isHome ? 'blur(20px) saturate(1.5)' : 'none',
        borderBottom: scrolled
          ? (darkMode ? '1px solid rgba(220,38,38,0.2)' : '1px solid rgba(220,38,38,0.1)')
          : '1px solid transparent',
        boxShadow: scrolled ? (darkMode ? '0 4px 40px rgba(0,0,0,0.5)' : '0 4px 30px rgba(0,0,0,0.06)') : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ── Logo ── */}
          <Link
            to="/"
            className="flex items-center gap-2.5 font-black text-lg group"
            id="nav-logo"
          >
            {/* Animated blood drop */}
            <div
              className="relative w-9 h-9 flex items-center justify-center"
              style={{
                animation: dropAnimating ? 'drop-in 0.8s cubic-bezier(0.34,1.56,0.64,1)' : undefined,
              }}
            >
              {/* Outer glow */}
              <div
                className="absolute inset-0 rounded-full blur-sm opacity-60 group-hover:opacity-100 transition-opacity duration-300"
                style={{ background: 'radial-gradient(circle, rgba(220,38,38,0.8), transparent)' }}
              />
              <Droplets
                className="w-8 h-8 relative z-10 transition-all duration-300 group-hover:scale-110"
                style={{
                  color: '#dc2626',
                  filter: 'drop-shadow(0 0 6px rgba(220,38,38,0.7))',
                }}
              />
              {/* Pulse ring */}
              <div
                className="absolute inset-0 rounded-full border border-red-500/40 animate-ping opacity-30"
                style={{ animationDuration: '2.5s' }}
              />
            </div>

            <div className="flex flex-col leading-none">
              <span
                className="hidden sm:block bg-clip-text text-transparent font-black"
                style={{
                  backgroundImage: 'linear-gradient(135deg, #ff8080, #dc2626, #991b1b)',
                  letterSpacing: '-0.02em',
                }}
              >
                BloodFinder
              </span>
              <span className="hidden sm:block text-[9px] font-bold tracking-[0.2em] text-red-700 uppercase -mt-0.5">
                Emergency Network
              </span>
            </div>
          </Link>

          {/* ── Desktop nav links ── */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`relative px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 group
                    ${isActive
                      ? 'text-primary-600 dark:text-primary-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                >
                  {/* Active indicator */}
                  {isActive && (
                    <span
                      className="absolute inset-0 rounded-lg"
                      style={{
                        background: darkMode ? 'rgba(220,38,38,0.08)' : 'rgba(220,38,38,0.05)',
                        border: darkMode ? '1px solid rgba(220,38,38,0.2)' : '1px solid rgba(220,38,38,0.15)'
                      }}
                    />
                  )}
                  {/* Hover bg */}
                  <span className="absolute inset-0 rounded-lg bg-slate-900/5 dark:bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="relative">{link.label}</span>
                  {/* Bottom underline */}
                  <span
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 bg-primary-500 transition-all duration-300"
                    style={{ width: isActive ? '70%' : '0%' }}
                  />
                </Link>
              );
            })}
          </div>

          {/* ── Right actions ── */}
          <div className="flex items-center gap-1.5">

            {/* Theme toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/8 transition-all duration-200"
              aria-label="Toggle theme"
              id="theme-toggle"
            >
              {darkMode
                ? <Sun className="w-4.5 h-4.5" />
                : <Moon className="w-4.5 h-4.5" />
              }
            </button>

            {/* Language toggle */}
            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="p-2 rounded-lg hover:bg-white/8 flex items-center gap-1 text-gray-400 hover:text-white transition-all duration-200"
              id="lang-toggle"
            >
              <Globe className="w-4.5 h-4.5" />
              <span className="text-[11px] font-bold uppercase">{language}</span>
            </button>

            {/* Notifications */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  className="p-2 rounded-lg hover:bg-white/8 relative text-gray-400 hover:text-white transition-all duration-200"
                  id="notif-btn"
                >
                  <Bell className="w-4.5 h-4.5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-600 text-white text-[9px] rounded-full flex items-center justify-center font-bold animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl overflow-hidden shadow-2xl border border-white/10"
                    style={{ background: 'rgba(15,0,0,0.95)', backdropFilter: 'blur(20px)' }}>
                    <div className="px-4 py-3 border-b border-white/8">
                      <h3 className="font-bold text-white text-sm flex items-center gap-2">
                        <Bell className="w-4 h-4 text-red-500" /> Notifications
                        {unreadCount > 0 && (
                          <span className="ml-auto text-[10px] bg-red-600/80 text-white px-2 py-0.5 rounded-full font-bold">{unreadCount} new</span>
                        )}
                      </h3>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {items.length === 0 ? (
                        <div className="p-6 text-center">
                          <div className="text-3xl mb-2">🔔</div>
                          <p className="text-gray-500 text-sm">No notifications yet</p>
                        </div>
                      ) : (
                        items.slice(0, 10).map((n) => (
                          <div
                            key={n._id}
                            className={`px-4 py-3 border-b border-white/5 text-sm hover:bg-white/5 transition-colors cursor-default
                              ${n.read ? 'opacity-60' : ''}`}
                          >
                            <div className="flex items-start gap-2">
                              <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${n.read ? 'bg-gray-600' : 'bg-red-500'}`} />
                              <div>
                                <p className="font-semibold text-white">{n.title}</p>
                                <p className="text-gray-400 text-xs mt-0.5">{n.message}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Auth buttons */}
            {user ? (
              <div className="hidden sm:flex items-center gap-2 ml-1">
                <Link
                  to={getProfilePath(user.role)}
                  className="flex items-center gap-2 text-sm px-3 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/8 transition-all duration-200"
                  id="user-profile"
                >
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold"
                    style={{ background: 'linear-gradient(135deg, #dc2626, #7f1d1d)' }}
                  >
                    {user.name?.[0]?.toUpperCase() || <User className="w-3 h-3" />}
                  </div>
                  <span className="max-w-[80px] truncate font-medium">{user.name}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-sm px-3 py-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-950/40 transition-all duration-200"
                  id="logout-btn"
                >
                  <LogOut className="w-4 h-4" />
                  {t.logout}
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 ml-1">
                <Link
                  to="/login"
                  className="text-sm font-semibold px-4 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/8 transition-all duration-200"
                  id="nav-login"
                >
                  {t.login}
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-bold px-5 py-2 rounded-xl text-white transition-all duration-300
                             hover:scale-105 hover:shadow-[0_0_25px_rgba(220,38,38,0.4)]"
                  style={{ background: 'linear-gradient(135deg, #dc2626, #991b1b)' }}
                  id="nav-register"
                >
                  {t.register}
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/8 transition-all"
              onClick={() => setOpen(!open)}
              id="mobile-menu-btn"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* ── Mobile menu ── */}
        {open && (
          <div
            className="md:hidden pb-5 pt-2 space-y-1 border-t border-slate-200 dark:border-white/8 mt-2"
            style={{ animation: 'fade-in-up 0.2s ease' }}
          >
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="block px-4 py-2.5 rounded-lg text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white font-medium transition-colors"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {!user && (
              <>
                <Link to="/login" className="block px-4 py-2.5 text-slate-600 dark:text-slate-300" onClick={() => setOpen(false)}>{t.login}</Link>
                <Link
                  to="/register"
                  className="block px-4 py-2.5 rounded-xl text-center text-white font-bold"
                  style={{ background: 'linear-gradient(135deg, #e11d48, #be123c)' }}
                  onClick={() => setOpen(false)}
                >
                  {t.register}
                </Link>
              </>
            )}
            {user && (
              <button onClick={handleLogout} className="block px-4 py-2.5 text-rose-500 font-medium w-full text-left">
                {t.logout}
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
