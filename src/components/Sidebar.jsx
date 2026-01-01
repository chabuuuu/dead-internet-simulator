import React, { useState, useEffect } from 'react';
import { generateTrends } from '../utils/trends';
import { generateFakeTrends } from '../services/gemini';
import { useSimulation } from '../context/SimulationContext';
import { Sparkles } from 'lucide-react';

const Sidebar = () => {
  const { getApiKeys, apiKeysInput } = useSimulation();
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchTrends = async () => {
    const keys = getApiKeys();
    if (keys.length > 0) {
      setLoading(true);
      const aiTrends = await generateFakeTrends(keys);
      setTrends(aiTrends);
      setLoading(false);
    } else {
      setTrends(generateTrends());
    }
  };

  useEffect(() => {
    fetchTrends();
    
    // Refresh trends every 60 seconds
    const interval = setInterval(fetchTrends, 60000);
    return () => clearInterval(interval);
  }, [apiKeysInput]); // Refetch if API keys change

  return (
    <div className="hidden lg:block w-80 pl-8 sticky top-4 h-fit">
      <div className="bg-cyber-light/50 backdrop-blur-md rounded-xl p-4 border border-cyber-accent/20 glow-box relative overflow-hidden">
        {loading && (
             <div className="absolute inset-0 bg-cyber-dark/50 flex items-center justify-center z-10 backdrop-blur-sm">
                 <Sparkles className="animate-spin text-cyber-accent" />
             </div>
        )}
        <h2 className="text-xl font-bold mb-4 text-cyber-accent glow-text flex items-center justify-between">
            What's Happening
            {getApiKeys().length > 0 && <Sparkles size={14} className="text-cyber-secondary animate-pulse" />}
        </h2>
        <div className="space-y-4">
          {trends.map((trend, index) => (
            <div key={index} className="hover:bg-white/5 p-2 rounded transition-colors cursor-pointer animate-in fade-in slide-in-from-bottom-2" style={{animationDelay: `${index * 100}ms`}}>
              <p className="text-xs text-cyber-muted">Trending in Simulation</p>
              <p className="font-bold text-cyber-text">{trend.topic}</p>
              <p className="text-xs text-cyber-muted">{trend.count}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
