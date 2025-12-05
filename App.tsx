import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Scan from './pages/Scan';
import Admin from './pages/Admin';

const App: React.FC = () => {
  return (
    <Router>
      <Navbar />
      <main className="relative min-h-screen bg-dark-900 text-slate-50">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/scan" element={<Scan />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>
    </Router>
  );
};

export default App;
