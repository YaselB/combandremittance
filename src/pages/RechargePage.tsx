// src/pages/RechargePage.tsx
import React, { useState, useEffect } from 'react';


const RECHARGE_RATE = 46; // 1 USD = 46 CUP
const SERVICE_FEE_PERCENT = 0.03; // 3%

const RechargePage: React.FC = () => {
  // ======== ESTADOS ========
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [cupAmount, setCupAmount] = useState<number>(1000);
  const [isBonusActive, setIsBonusActive] = useState<boolean>(false);
  const [baseUsd, setBaseUsd] = useState<number>(0);
  const [feeUsd, setFeeUsd] = useState<number>(0);
  const [totalUsd, setTotalUsd] = useState<number>(0);

  // ======== FUNCIONES DE CÁLCULO ========
  const calculate = (cup: number) => {
    const base = cup / RECHARGE_RATE;
    const fee = base * SERVICE_FEE_PERCENT;
    const total = base + fee;
    setBaseUsd(base);
    setFeeUsd(fee);
    setTotalUsd(total);
  };

  // ======== HANDLERS ========
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 8);
    setPhoneNumber(value);
  };

  const handleCupChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value) || 0;
    setCupAmount(val);
    calculate(val);
  };

  const handlePresetSelect = (amount: number) => {
    setCupAmount(amount);
    calculate(amount);
  };

  const toggleBonus = () => {
    setIsBonusActive(!isBonusActive);
  };

  // ======== EFECTO INICIAL ========
  useEffect(() => {
    calculate(cupAmount);
  }, []);

  // ======== RENDER ========
  return (
    <div className="font-sans bg-slate-100 text-slate-800 antialiased relative min-h-screen py-6">
      <main className="max-w-4xl mx-auto px-4 space-y-5">
        {/* ENCABEZADO */}
        <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <div>
            <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
                </svg>
              </div>
              Recargas Móviles Internacionales
            </h1>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">Envía saldo celular a Cuba al instante</p>
          </div>
          <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-full uppercase tracking-wider">
            Tasa: 1 USD = 46 CUP
          </span>
        </div>

        {/* MÓDULO PRINCIPAL */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* COLUMNA IZQUIERDA */}
            <div className="lg:col-span-7 space-y-6">
              {/* PASO 1: Número Telefónico */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-black flex items-center justify-center">
                    1
                  </span>
                  <label className="text-xs font-black text-slate-900 uppercase tracking-wider">
                    Número Celular de Destino
                  </label>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500 font-black text-sm">
                    +53
                  </div>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={handlePhoneChange}
                    placeholder="5X XX XX XX"
                    maxLength={8}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-base font-bold text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition-all placeholder:font-normal placeholder:text-slate-400"
                  />
                </div>
              </div>

              <hr className="border-slate-100" />

              {/* PASO 2: Selección de Saldo */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-black flex items-center justify-center">
                      2
                    </span>
                    <label className="text-xs font-black text-slate-900 uppercase tracking-wider">
                      Monto a Recibir
                    </label>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400">Selecciona o escribe el monto</span>
                </div>

                {/* Botones de acceso rápido */}
                <div className="grid grid-cols-3 gap-2.5">
                  {[500, 1000, 2000].map((amount) => {
                    const isSelected = cupAmount === amount;
                    const usdEquivalent = (amount / RECHARGE_RATE).toFixed(2);
                    return (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => handlePresetSelect(amount)}
                        className={`border-2 rounded-xl p-3 text-center transition-all focus:outline-none ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/50'
                            : 'border-slate-200 bg-slate-50 hover:bg-white'
                        }`}
                      >
                        <span
                          className={`block text-sm font-black ${
                            isSelected ? 'text-indigo-900' : 'text-slate-900 group-hover:text-indigo-600'
                          }`}
                        >
                          {amount.toLocaleString()} CUP
                        </span>
                        <span
                          className={`block text-[10px] font-bold ${
                            isSelected ? 'text-indigo-600' : 'text-slate-400'
                          }`}
                        >
                          ${usdEquivalent} USD
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Campo manual */}
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                    O escribe un monto personalizado:
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={cupAmount}
                      onChange={handleCupChange}
                      min={100}
                      step={50}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-black text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition-all"
                    />
                    <span className="absolute right-3.5 top-2.5 text-xs font-black text-slate-400">CUP</span>
                  </div>
                </div>
              </div>

              <hr className="border-slate-100" />

              {/* Switch de Bonos */}
              <div
                className="p-3.5 rounded-xl border border-indigo-100 bg-indigo-50/40 hover:bg-indigo-50/80 transition-all cursor-pointer flex items-center justify-between gap-3 select-none"
                onClick={toggleBonus}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-indigo-100 text-indigo-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.25v8.25a1.5 1.5 0 0 1-1.5 1.5H4.5A1.5 1.5 0 0 1 3 19.5v-8.25M12 4.875A2.625 2.625 0 1 0 9.375 7.5H12m0-2.625A2.625 2.625 0 1 1 14.625 7.5H12m0 0V21m-9.75-9.75h19.5" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-xs font-black text-slate-900 block leading-tight">
                      Aplicar a bonos activos de Etecsa
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500">
                      Aprovecha las promociones oficiales de datos/minutos
                    </span>
                  </div>
                </div>

                {/* Switch */}
                <div
                  className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ease-in-out flex-shrink-0 ${
                    isBonusActive ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ease-in-out ${
                      isBonusActive ? 'translate-x-6' : ''
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* COLUMNA DERECHA: Resumen y Pago */}
            <div className="lg:col-span-5 flex flex-col justify-between bg-slate-900 rounded-2xl p-5 text-white border border-slate-800">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-500 text-white text-[10px] font-black flex items-center justify-center">
                      3
                    </span>
                    <span className="text-xs font-black uppercase tracking-wider text-slate-200">
                      Resumen de Cuenta
                    </span>
                  </div>
                  <span className="text-[9px] font-extrabold text-emerald-400 bg-emerald-950/80 border border-emerald-800/80 px-2 py-0.5 rounded-full uppercase">
                    Al Instante
                  </span>
                </div>

                <div className="space-y-3 text-xs font-semibold">
                  <div className="flex justify-between items-center p-2.5 bg-slate-800/60 rounded-xl border border-slate-700/50">
                    <span className="text-slate-300">Recibe en Cubacel:</span>
                    <span className="text-sm font-black text-emerald-400">
                      {cupAmount.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} CUP
                    </span>
                  </div>

                  {/* Bono activo badge */}
                  {isBonusActive && (
                    <div className="flex items-center justify-between p-2 rounded-lg bg-indigo-950/80 border border-indigo-800/80 text-indigo-300 text-[11px] font-extrabold">
                      <span className="flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 text-indigo-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.25v8.25a1.5 1.5 0 0 1-1.5 1.5H4.5A1.5 1.5 0 0 1 3 19.5v-8.25M12 4.875A2.625 2.625 0 1 0 9.375 7.5H12m0-2.625A2.625 2.625 0 1 1 14.625 7.5H12m0 0V21m-9.75-9.75h19.5" />
                        </svg>
                        Promoción ETECSA:
                      </span>
                      <span className="text-emerald-400">Bono Aplicado</span>
                    </div>
                  )}

                  <div className="space-y-1.5 px-1 pt-1">
                    <div className="flex justify-between text-slate-400">
                      <span>Costo Equivalente:</span>
                      <span className="text-white font-bold">
                        ${baseUsd.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Comisión de servicio (3%):</span>
                      <span className="text-white font-bold">
                        ${feeUsd.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-baseline justify-between">
                  <span className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">
                    Total a Pagar
                  </span>
                  <div className="text-right">
                    <span className="text-2xl font-black text-emerald-400 block leading-none">
                      ${totalUsd.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                    </span>
                    <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">
                      Procesamiento seguro
                    </span>
                  </div>
                </div>
              </div>

              {/* Botón de pago */}
              <button
                type="button"
                onClick={() => alert('Procesando recarga...')}
                className="w-full mt-6 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase tracking-wider py-4 px-4 rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
                Pagar Recarga
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default RechargePage;