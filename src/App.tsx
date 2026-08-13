// src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import RemitPay from './pages/RemitPay';
import Dashboard from './pages/Dashboard'; // ← importa tu componente
import PaymentPortal from './pages/PaymentPortal';
import HomePage from './pages/HomePage';
import RatesPage from './pages/RatesPage';
import RechargePage from './pages/RechargePage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/remitpay" element={<RemitPay />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/portal" element={<PaymentPortal />} />
        <Route path="/rates" element={<RatesPage />} />
        <Route path="/recharge" element={<RechargePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;