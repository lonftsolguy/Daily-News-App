
import React from 'react';
import { Settings as SettingsType } from '../types';

interface SettingsProps {
  settings: SettingsType;
  onUpdate: (newSettings: SettingsType) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onUpdate }) => {
  const categories = ["Politics", "Technology", "Finance", "Emerging Markets", "Energy", "Healthcare", "Defense"];

  const toggleCategory = (cat: string) => {
    const newCats = settings.categories.includes(cat)
      ? settings.categories.filter(c => c !== cat)
      : [...settings.categories, cat];
    onUpdate({ ...settings, categories: newCats });
  };

  return (
    <div className="animate-premium space-y-12">
      <div>
        <h2 className="text-4xl font-black text-white tracking-tighter">Configuration</h2>
        <p className="text-zinc-500 mt-2 font-medium">Calibrate your intelligence delivery parameters.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* WhatsApp Card */}
        <section className="glass rounded-premium p-8 space-y-8">
          <div className="flex items-center gap-3">
             <i className="fab fa-whatsapp text-zinc-500 text-xl"></i>
             <h3 className="text-sm font-black uppercase tracking-[0.2em] text-zinc-400">Connectivity</h3>
          </div>
          
          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">WhatsApp Identity</label>
              <input 
                type="tel"
                value={settings.whatsappNumber}
                onChange={(e) => onUpdate({ ...settings, whatsappNumber: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/5 p-4 rounded-2xl text-white outline-none focus:border-blue-500/50 transition-colors font-bold"
                placeholder="+00 000 000 000"
              />
            </div>
            
            <div className="space-y-3">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Delivery Sync</label>
              <input 
                type="time"
                value={settings.preferredTime}
                onChange={(e) => onUpdate({ ...settings, preferredTime: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/5 p-4 rounded-2xl text-white outline-none focus:border-blue-500/50 transition-colors font-bold"
              />
            </div>
          </div>
        </section>

        {/* Categories Card */}
        <section className="glass rounded-premium p-8 space-y-8">
          <div className="flex items-center gap-3">
             <i className="fas fa-filter text-zinc-500 text-xl"></i>
             <h3 className="text-sm font-black uppercase tracking-[0.2em] text-zinc-400">Intelligence Focus</h3>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className={`px-6 py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all duration-300 border ${
                  settings.categories.includes(cat)
                    ? 'bg-white text-black border-white'
                    : 'bg-transparent text-zinc-500 border-white/10 hover:border-white/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
            * Markets includes specialized Africa/Asia focus.
          </p>
        </section>
      </div>

      <div className="pt-8 border-t border-white/5 flex justify-end">
        <button className="bg-white text-black h-14 px-12 rounded-premium font-black uppercase tracking-widest text-xs hover:bg-zinc-200 transition-colors active:scale-95">
          Save Profile
        </button>
      </div>
    </div>
  );
};

export default Settings;
