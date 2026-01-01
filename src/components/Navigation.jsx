import React, { useState } from 'react';
import { Home, Hash, Bell, Mail, User, ShieldAlert, Cpu, Settings, Key } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

const NavItem = ({ icon: Icon, label, active, onClick }) => (
  <div 
    onClick={onClick}
    className={`flex items-center gap-4 p-3 rounded-full hover:bg-white/10 cursor-pointer transition-colors ${active ? 'font-bold' : ''}`}
  >
    <Icon size={26} className={active ? 'text-cyber-accent' : 'text-cyber-text'} />
    <span className={`text-xl hidden xl:block ${active ? 'text-cyber-accent' : 'text-cyber-text'}`}>{label}</span>
  </div>
);

const Navigation = () => {
    const { apiKeysInput, updateApiKeys, getApiKeys, toxicityLevel, updateToxicity } = useSimulation();
    const [showSettings, setShowSettings] = useState(false);
    const validKeysCount = getApiKeys().length;

  return (
    <div className="hidden sm:flex flex-col items-end xl:items-start w-20 xl:w-64 sticky top-0 h-screen p-4 border-r border-white/5 bg-cyber-dark/50 z-20">
      <div className="mb-8 p-3">
        <Cpu size={40} className="text-cyber-accent glow-text" />
      </div>
      
      <div className="space-y-2 w-full">
        <NavItem icon={Home} label="Home" active />
        <NavItem icon={Hash} label="Explore" />
        <NavItem icon={Bell} label="Notifications" />
        <NavItem icon={Mail} label="Messages" />
        <NavItem icon={User} label="Profile" />
        <NavItem 
            icon={Settings} 
            label="God Mode" 
            active={showSettings} 
            onClick={() => setShowSettings(!showSettings)}
        />
      </div>

      {showSettings && (
        <div className="mt-4 p-4 bg-cyber-light/80 backdrop-blur rounded-xl border border-cyber-accent/20 w-full animate-in fade-in slide-in-from-left-4">
            <h3 className="text-cyber-accent font-bold mb-2 text-sm uppercase tracking-wider">God Mode Controls</h3>
            
            {/* API Keys Input */}
            <div className="mb-4">
                <div className="flex justify-between items-baseline mb-1">
                    <label className="text-xs text-cyber-muted">Gemini API Keys</label>
                    <span className="text-[10px] text-cyber-accent">{validKeysCount} Loaded</span>
                </div>
                <div className="flex items-start gap-2 bg-black/40 rounded p-2 border border-white/10 focus-within:border-cyber-accent transition-colors">
                    <Key size={14} className="text-cyber-muted mt-1" />
                    <textarea 
                        value={apiKeysInput}
                        onChange={(e) => updateApiKeys(e.target.value)}
                        placeholder="Paste Keys Here (One per line)"
                        className="bg-transparent border-none text-xs w-full text-cyber-text focus:ring-0 p-0 h-20 resize-none font-mono"
                    />
                </div>
                {validKeysCount === 0 && <p className="text-[10px] text-red-400 mt-1">Required for AI generation</p>}
                <p className="text-[10px] text-cyber-muted mt-1 opacity-50">Auto-rotates keys on rate limit.</p>
            </div>

            {/* Toxicity Slider */}
            <div className="mb-2">
                <div className="flex justify-between text-xs mb-1">
                    <label className="text-cyber-muted">Toxicity Level</label>
                    <span className={`font-bold ${toxicityLevel > 70 ? 'text-red-500' : toxicityLevel < 30 ? 'text-green-400' : 'text-cyber-accent'}`}>
                        {toxicityLevel}%
                    </span>
                </div>
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={toxicityLevel}
                    onChange={(e) => updateToxicity(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyber-accent hover:accent-cyber-secondary"
                />
                <div className="flex justify-between text-[10px] text-cyber-muted mt-1">
                    <span>Heaven</span>
                    <span>Hell</span>
                </div>
            </div>
        </div>
      )}

      <div className="mt-auto w-full">
         <button className="bg-cyber-accent text-cyber-dark font-bold py-3 px-8 rounded-full w-full shadow-[0_0_15px_rgba(0,243,255,0.4)] hover:shadow-[0_0_25px_rgba(0,243,255,0.6)] transition-all hidden xl:block">
            Post
         </button>
         <div className="xl:hidden bg-cyber-accent p-3 rounded-full flex justify-center shadow-[0_0_15px_rgba(0,243,255,0.4)]">
            <span className="font-bold text-cyber-dark text-xl">+</span>
         </div>
      </div>
    </div>
  );
};

export default Navigation;
