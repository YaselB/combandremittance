// src/pages/Dashboard.tsx
import React, { useState } from 'react';
import '../styles/Dashboard.css';
import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const [activeNav, setActiveNav] = useState<string>('remesas');
  const navigate = useNavigate();

  const handleNavClick = (navId: string) => {
    setActiveNav(navId);
    if (navId === 'remesas') {
      navigate('/remitpay'); // o '/' si RemitPay está en la raíz
    }
  };

  return (
    <div className="font-sans bg-brand-lightBg text-slate-800 antialiased relative min-h-screen pb-24">
      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 sm:h-20 flex items-center justify-between">
          {/* Logo */}
          <a href="#" className="flex items-center gap-2.5">
            <div className="w-10 h-10 sm:w-11 sm:h-11 bg-gradient-to-tr from-brand-blue to-blue-600 rounded-2xl flex items-center justify-center text-white font-extrabold text-xl sm:text-2xl shadow-lg shadow-brand-blue/30">
              R
            </div>
            <span className="text-xl sm:text-2xl font-black tracking-tight text-brand-darkBlue">
              Remit<span className="text-brand-blue">Pay</span>
            </span>
          </a>

          {/* Acciones derecha */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Soporte */}
            <button
              title="Soporte Técnico"
              className="flex items-center gap-1.5 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl bg-emerald-50 border border-emerald-200/80 hover:bg-emerald-100/80 text-emerald-700 transition-all shadow-sm active:scale-95 text-xs font-extrabold"
            >
              <svg
                className="w-5 h-5 stroke-emerald-600"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a.75.75 0 01-1.074-.865 5.25 5.25 0 001.294-2.83C4.241 15.932 3 14.07 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
                />
              </svg>
              <span>Soporte</span>
            </button>

            {/* Carrito */}
            <button
              title="Ver Carrito"
              className="relative p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-slate-100 text-brand-darkBlue transition-all shadow-sm active:scale-95"
            >
              <svg
                className="w-6 h-6 text-brand-darkBlue"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121 0 2.078-.813 2.247-1.928l1.3-8.5a.75.75 0 00-.741-.864H5.106M7.5 14.25L5.106 5.106M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
                />
              </svg>
              {/* Badge */}
              <span className="absolute -top-1 -right-1 bg-brand-green text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                0
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Aquí irá el contenido interior */}
        <div className="text-center text-slate-400 py-20">
          <p className="text-lg font-semibold">Contenido del panel</p>
          <p className="text-sm">Próximamente...</p>
        </div>
      </main>

      {/* NAVEGACIÓN INFERIOR */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="max-w-md mx-auto grid grid-cols-4 h-16 relative">
          {/* Botón 1: Remesas */}
          <button
            onClick={() => handleNavClick('remesas')}
            className={`nav-item relative flex flex-col items-center justify-center gap-1 text-slate-400 transition-all duration-200 ${activeNav === 'remesas' ? 'active' : ''}`}
          >
            <div className="active-indicator absolute top-0 w-8 h-1 bg-brand-blue rounded-b-full"></div>
            <svg
              className="w-6 h-6 stroke-slate-400 transition-all duration-200"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 12L3 21l18-9L3 3l3 9zm0 0h7.5"
              />
            </svg>
            <span className="text-[11px] font-extrabold tracking-tight">Remesas</span>
          </button>

          {/* Botón 2: Recargas */}
          <button
            onClick={() => handleNavClick('recargas')}
            className={`nav-item relative flex flex-col items-center justify-center gap-1 text-slate-400 transition-all duration-200 ${activeNav === 'recargas' ? 'active' : ''}`}
          >
            <div className="active-indicator absolute top-0 w-8 h-1 bg-brand-blue rounded-b-full"></div>
            <svg
              className="w-6 h-6 stroke-slate-400 transition-all duration-200"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3"
              />
            </svg>
            <span className="text-[11px] font-extrabold tracking-tight">Recargas</span>
          </button>

          {/* Botón 3: Combos */}
          <button
            onClick={() => handleNavClick('combos')}
            className={`nav-item relative flex flex-col items-center justify-center gap-1 text-slate-400 transition-all duration-200 ${activeNav === 'combos' ? 'active' : ''}`}
          >
            <div className="active-indicator absolute top-0 w-8 h-1 bg-brand-blue rounded-b-full"></div>
            <svg
              className="w-6 h-6 stroke-slate-400 transition-all duration-200"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
              />
            </svg>
            <span className="text-[11px] font-extrabold tracking-tight">Combos</span>
          </button>

          {/* Botón 4: Tasas */}
          <button
            onClick={() => handleNavClick('tasas')}
            className={`nav-item relative flex flex-col items-center justify-center gap-1 text-slate-400 transition-all duration-200 ${activeNav === 'tasas' ? 'active' : ''}`}
          >
            <div className="active-indicator absolute top-0 w-8 h-1 bg-brand-blue rounded-b-full"></div>
            <svg
              className="w-6 h-6 stroke-slate-400 transition-all duration-200"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 005.814-5.519l2.74-1.22m0 0l-5.94-2.28 2.28 5.941"
              />
            </svg>
            <span className="text-[11px] font-extrabold tracking-tight">Tasas</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default Dashboard;
