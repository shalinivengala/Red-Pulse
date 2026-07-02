import BloodCompatibilityWheel from '../../components/BloodCompatibilityWheel';

const BloodGroups = () => {
  return (
    <div className="bg-slate-50 text-slate-800 dark:bg-gray-950 dark:text-white min-h-screen py-16 overflow-hidden transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: Info */}
          <div>
            <div className="inline-block text-xs font-bold tracking-[0.3em] uppercase text-rose-600 dark:text-rose-400 mb-4
                            border border-rose-200 dark:border-rose-950 bg-rose-50 dark:bg-transparent rounded-full px-4 py-1.5">
              Smart Compatibility
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
              Interactive Blood{' '}
              <span className="bg-clip-text text-transparent"
                style={{ backgroundImage: 'linear-gradient(135deg, #fb7185, #e11d48)' }}>
                Compatibility
              </span>{' '}Wheel
            </h2>
            <p className="text-slate-650 dark:text-gray-400 text-lg leading-relaxed mb-8">
              Click any blood type to instantly see who you can donate to and receive from.
              Our AI uses this compatibility matrix to match the right donors to the right patients in seconds.
            </p>

            <div className="space-y-4">
              {[
                { icon: '🌍', title: 'O− Universal Donor', desc: 'Can donate to all 8 blood types — the most critical group to donate.' },
                { icon: '♾️', title: 'AB+ Universal Receiver', desc: 'Can receive from all 8 blood types — compatible with any donation.' },
                { icon: '⚡', title: 'Emergency Protocol', desc: 'O− is always used for emergencies when blood type is unknown.' },
              ].map(item => (
                <div key={item.title} className="flex items-start gap-4 p-4 rounded-xl border border-slate-200 bg-white hover:border-rose-500/30 hover:bg-slate-100/50 dark:border-white/5 dark:bg-white/[0.03] dark:hover:border-rose-900/40 dark:hover:bg-white/[0.05] transition-all duration-300">
                  <span className="text-2xl flex-shrink-0">{item.icon}</span>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white text-sm mb-1">{item.title}</div>
                    <div className="text-slate-500 dark:text-gray-400 text-sm">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Wheel */}
          <div className="flex justify-center lg:justify-end">
            <BloodCompatibilityWheel />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BloodGroups;
