import { Link } from 'react-router-dom';
import {
  Droplets,
  Heart,
  Phone,
  Mail,
  MapPin,
  ArrowRight
} from 'lucide-react';

import {
  FaGithub,
  FaTwitter,
  FaLinkedin
} from 'react-icons/fa';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #080000 0%, #040000 100%)',
        borderTop: '1px solid rgba(220,38,38,0.15)',
      }}
    >
      {/* Background glow */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-96 h-32 blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(120,0,0,0.3), transparent)' }}
      />

      <div className="relative max-w-7xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand column */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="relative w-10 h-10 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full blur-md opacity-50"
                  style={{ background: 'rgba(220,38,38,0.6)' }} />
                <Droplets className="w-8 h-8 relative z-10 text-red-500" style={{ filter: 'drop-shadow(0 0 6px rgba(220,38,38,0.7))' }} />
              </div>
              <div>
                <div className="font-black text-lg bg-clip-text text-transparent"
                  style={{ backgroundImage: 'linear-gradient(135deg, #ff8080, #dc2626)' }}>
                  BloodFinder
                </div>
                <div className="text-[9px] text-red-800 font-bold uppercase tracking-widest">Emergency Network</div>
              </div>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed mb-5">
              AI-powered blood donation network connecting donors, patients, hospitals, and blood banks across India. Saving lives, one drop at a time.
            </p>
            <div className="flex items-center gap-3">
              {[
                { Icon: FaGithub, href: '#', label: 'GitHub' },
                { Icon: FaTwitter, href: '#', label: 'Twitter' },
                { Icon: FaLinkedin, href: '#', label: 'LinkedIn' },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 hover:text-white transition-all duration-200 border border-white/8 hover:border-red-700/50 hover:bg-red-950/40"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2.5">
              {[
                { to: '/', label: 'Home' },
                { to: '/about', label: 'About Us' },
                { to: '/contact', label: 'Contact' },
                { to: '/register', label: 'Register as Donor' },
                { to: '/login', label: 'Emergency Request' },
              ].map(({ to, label }) => (
                <li key={label}>
                  <Link
                    to={to}
                    className="text-gray-500 hover:text-red-400 text-sm transition-colors duration-200 flex items-center gap-1.5 group"
                  >
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all duration-200 text-red-500" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Blood Groups */}
          <div>
            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Blood Groups</h4>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => (
                <div
                  key={type}
                  className="text-center py-1.5 rounded-lg text-xs font-black text-white/80
                             hover:text-white hover:scale-110 transition-all duration-200 cursor-default"
                  style={{
                    background: 'radial-gradient(circle at 35% 35%, rgba(180,0,0,0.6), rgba(60,0,0,0.8))',
                    border: '1px solid rgba(220,38,38,0.2)',
                  }}
                >
                  {type}
                </div>
              ))}
            </div>
            <p className="text-gray-600 text-xs">Click any blood type to find compatible donors near you.</p>
          </div>

          {/* Emergency Contact */}
          <div>
            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">Emergency</h4>
            <div className="space-y-3">
              <div
                className="flex items-center gap-3 p-3 rounded-xl border border-red-900/50"
                style={{ background: 'rgba(220,38,38,0.08)' }}
              >
                <Phone className="w-4 h-4 text-red-500 flex-shrink-0" />
                <div>
                  <div className="text-xs text-gray-500 font-medium">National Blood Helpline</div>
                  <div className="text-white font-bold">104 / 1912</div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-500">
                <Mail className="w-4 h-4 text-red-700/70 flex-shrink-0" />
                <span>emergency@bloodfinder.in</span>
              </div>
              <div className="flex items-start gap-3 text-sm text-gray-500">
                <MapPin className="w-4 h-4 text-red-700/70 flex-shrink-0 mt-0.5" />
                <span>Serving 500+ cities across India</span>
              </div>
            </div>

            {/* SOS Button */}
            <Link
              to="/register"
              id="footer-sos"
              className="mt-5 flex items-center justify-center gap-2 w-full py-3 rounded-xl font-bold text-sm
                         text-white transition-all duration-300 hover:scale-105
                         hover:shadow-[0_0_30px_rgba(220,38,38,0.5)] animate-glow-pulse"
              style={{ background: 'linear-gradient(135deg, #dc2626, #7f1d1d)' }}
            >
              🚨 Emergency SOS
            </Link>
          </div>
        </div>

        {/* Divider */}
        <div
          className="my-10"
          style={{ height: 1, background: 'linear-gradient(90deg, transparent, rgba(220,38,38,0.25), transparent)' }}
        />

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-600">
          <div className="flex items-center gap-1">
            © {currentYear} BloodFinder. Made with{' '}
            <Heart className="w-3 h-3 text-red-600 mx-0.5 animate-heartbeat" />
            {' '}for a better India.
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
              All systems operational
            </span>
            <a href="#" className="hover:text-gray-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-gray-400 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-gray-400 transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
