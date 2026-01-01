import React, { createContext, useContext, useState, useEffect } from 'react';

const SimulationContext = createContext();

export const useSimulation = () => useContext(SimulationContext);

export const SimulationProvider = ({ children }) => {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [toxicityLevel, setToxicityLevel] = useState(50); // 0-100

  useEffect(() => {
    localStorage.setItem('gemini_api_key', apiKey);
  }, [apiKey]);

  const updateApiKey = (key) => setApiKey(key);
  const updateToxicity = (level) => setToxicityLevel(level);

  return (
    <SimulationContext.Provider value={{ apiKey, updateApiKey, toxicityLevel, updateToxicity }}>
      {children}
    </SimulationContext.Provider>
  );
};
