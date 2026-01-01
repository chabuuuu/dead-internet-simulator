import React from 'react';
import Navigation from './components/Navigation';
import Feed from './components/Feed';
import Sidebar from './components/Sidebar';
import { SimulationProvider } from './context/SimulationContext';

function App() {
  return (
    <SimulationProvider>
      <div className="min-h-screen bg-cyber-dark flex justify-center">
        <div className="flex w-full max-w-7xl">
          <Navigation />
          <Feed />
          <Sidebar />
        </div>
      </div>
    </SimulationProvider>
  );
}

export default App;
