import React from 'react';
import '@radix-ui/themes/styles.css';
import { Theme } from '@radix-ui/themes';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Home from "./pages/Home";
import CrimeMap from "./pages/CrimeMap";
import Prediction from "./pages/Prediction";
import Deployment from "./pages/Deployment";
import Alerts from "./pages/Alerts";
import Monitoring from "./pages/Monitoring";
import Analytics from "./pages/Analytics";
import NotFound from "./pages/NotFound";


const App: React.FC = () => {
  return (
    <Theme appearance="inherit" radius="large" scaling="100%">
      <Router>
        <main className="min-h-screen font-sans">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/crime-map" element={<CrimeMap />} />
            <Route path="/prediction" element={<Prediction />} />
            <Route path="/deployment" element={<Deployment />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/monitoring" element={<Monitoring />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <ToastContainer
            position="top-right"
            autoClose={3000}
            newestOnTop
            closeOnClick
            pauseOnHover
          />
        </main>
      </Router>
    </Theme>
  );
}

export default App;