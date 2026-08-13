// src/pages/RatesPage.tsx
import React, { useState, useEffect } from 'react';

type RateOption = '670' | '998' | '46' | '1_USD_CLASSIC' | '1_USD_CASH';

const RatesPage: React.FC = () => {
  // ======== ESTADOS ========
  const [amount, setAmount] = useState<number>(100);
  const [selectedRate, setSelectedRate] = useState<RateOption>('670');
  const [totalToPay, setTotalToPay] = useState<number>(0);
  const [receiveAmount, setReceiveAmount] = useState<string>('0.00');
  const [receiveCurrency, setReceiveCurrency] = useState<string>('CUP');
  const [feePercentage, setFeePercentage] = useState<number>(0.04);

  // ======== FUNCIÓN DE CÁLCULO ========
  const runCalculator = () => {
    const usdAmount = Math.max(0, amount);
    // Determinar comisión
    const fee = selectedRate === '46' ? 0.03 : 0.04;
    setFeePercentage(fee);
    const total = usdAmount * (1 + fee);
    setTotalToPay(total);

    // Calcular lo que recibe el destinatario
    if (selectedRate === '1_USD_CLASSIC' || selectedRate === '1_USD_CASH') {
      // Tasa 1:1, recibe en USD
      setReceiveAmount(usdAmount.toFixed(2));
      setReceiveCurrency('USD');
    } else {
      const rate = parseFloat(selectedRate);
      const received = usdAmount * rate;
      setReceiveAmount(received.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
      setReceiveCurrency('CUP');
    }
  };

  // ======== EFECTO PARA ACTUALIZAR CÁLCULO ========
  useEffect(() => {
    runCalculator();
  }, [amount, selectedRate]);

  // ======== HANDLERS ========
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value) || 0;
    setAmount(val);
  };

  const handleRateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedRate(e.target.value as RateOption);
  };

  // ======== DATOS PARA TABLAS ========
  const officialRates = [
    { label: '1 USD (Tarjeta CUP)', desc: 'Depósito en Tarjeta CUP', rate: '998.00 CUP', bg: 'bg-blue-100/80', text: 'text-brand-blue' },
    { label: '1 USD (Efectivo CUP)', desc: 'Entrega Cash en Cuba', rate: '670.00 CUP', bg: 'bg-emerald-100/80', text: 'text-emerald-600' },
    { label: '1 USD (Saldo Móvil)', desc: 'Recarga Telefónica en Cuba', rate: '46.00 CUP', bg: 'bg-indigo-100/80', text: 'text-indigo-600' },
    { label: '1 USD (Tarjeta Clásica)', desc: 'USD en Tarjeta USD', rate: '1.00 USD', bg: 'bg-amber-100/80', text: 'text-amber-600' },
    { label: '1 USD (Efectivo USD)', desc: 'USD Físico en mano', rate: '1.00 USD', bg: 'bg-sky-100/80', text: 'text-sky-600' },
  ];

  const informalRates = [
    { label: '1 EUR', desc: 'Euro zona informal', rate: '775.00 CUP', bg: 'bg-indigo-100/80', text: 'text-indigo-600' },
    { label: '1 USD', desc: 'Dólar informal calle', rate: '670.00 CUP', bg: 'bg-emerald-100/80', text: 'text-emerald-600' },
    { label: '1 MLC', desc: 'Moneda Virtual', rate: '460.00 CUP', bg: 'bg-purple-100/80', text: 'text-purple-600' },
  ];

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="font-sans bg-slate-100 text-slate-800 antialiased relative min-h-screen py-6">
      <main className="max-w-4xl mx-auto px-4 space-y-5">
        {/* ENCABEZADO */}
        <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <div>
            <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-blue-50 text-brand-blue border border-blue-100/60">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                </svg>
              </div>
              Tasas de Cambio & Conversión
            </h1>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">Consulta los valores y calcula tu envío al instante</p>
          </div>
          <span className="text-[10px] font-extrabold text-brand-blue bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full uppercase tracking-wider">
            Hoy
          </span>
        </div>

        {/* CALCULADORA */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-brand-darkBlue p-5 rounded-2xl text-white shadow-xl relative overflow-hidden border border-slate-800">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
            <span className="text-xs font-black uppercase tracking-wider flex items-center gap-2 text-cyan-400">
              <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 19.5h15a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5h-15A1.5 1.5 0 003 6v12a1.5 1.5 0 001.5 1.5zM6.75 9h10.5M6.75 12.75h3M14.25 12.75h3M6.75 15.75h3M14.25 15.75h3" />
              </svg>
              Calculadora de Envíos RemitPay
            </span>
            <span className="text-[10px] font-bold text-slate-400">Selecciona el método</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Monto */}
            <div>
              <label className="block text-[10px] font-extrabold text-slate-300 uppercase tracking-wider mb-1">Monto a Enviar (USD)</label>
              <div className="relative">
                <input
                  type="number"
                  value={amount}
                  onChange={handleAmountChange}
                  className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2.5 text-sm font-black text-white focus:outline-none focus:border-brand-accent transition-all"
                />
                <span className="absolute right-3 top-2.5 text-xs font-black text-slate-400">USD</span>
              </div>
            </div>

            {/* Selector de Tasa */}
            <div>
              <label className="block text-[10px] font-extrabold text-slate-300 uppercase tracking-wider mb-1">Tipo de Tasa / Entrega</label>
              <select
                value={selectedRate}
                onChange={handleRateChange}
                className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2.5 text-xs font-black text-white focus:outline-none focus:border-brand-accent transition-all cursor-pointer"
              >
                <option value="670">USD ➔ Efectivo CUP</option>
                <option value="998">USD ➔ Tarjeta CUP</option>
                <option value="46">USD ➔ Saldo Móvil CUP</option>
                <option value="1_USD_CLASSIC">USD ➔ Tarjeta Clásica</option>
                <option value="1_USD_CASH">USD ➔ Efectivo USD</option>
              </select>
            </div>

            {/* Resultado */}
            <div className="bg-slate-950/70 border border-slate-800/90 rounded-xl p-3 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Tu Destinatario Recibe</span>
                <div className="text-xl font-black text-emerald-400 leading-tight">
                  {receiveAmount} {receiveCurrency}
                </div>
              </div>
              <div className="pt-2 mt-1 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400 font-bold">
                <span>Total a pagar (<span className="text-white">+{(feePercentage * 100).toFixed(0)}%</span>):</span>
                <span className="text-white font-extrabold">
                  ${totalToPay.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* TABLAS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Tasas Oficiales RemitPay */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <svg className="w-4 h-4 text-brand-blue" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
                </svg>
                Tasas Oficiales RemitPay
              </h2>
            </div>

            <div className="space-y-2">
              {officialRates.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-7 h-7 rounded-lg ${item.bg} ${item.text} flex items-center justify-center font-black text-xs`}>
                      $
                    </div>
                    <div>
                      <span className="text-xs font-extrabold text-slate-900 block leading-tight">{item.label}</span>
                      <span className="text-[10px] font-semibold text-slate-500">{item.desc}</span>
                    </div>
                  </div>
                  <span className={`text-sm font-black ${item.text}`}>{item.rate}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Mercado Informal */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h2 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                </svg>
                Mercado Informal (Cuba)
              </h2>
              <span className="text-[9px] font-black bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full border border-amber-100">Referencial</span>
            </div>

            <div className="space-y-2">
              {informalRates.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-7 h-7 rounded-lg ${item.bg} ${item.text} flex items-center justify-center font-black text-xs`}>
                      {item.label.charAt(0)}
                    </div>
                    <div>
                      <span className="text-xs font-extrabold text-slate-900 block leading-tight">{item.label}</span>
                      <span className="text-[10px] font-semibold text-slate-500">{item.desc}</span>
                    </div>
                  </div>
                  <span className={`text-sm font-black ${item.text}`}>{item.rate}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AVISO */}
        <div className="bg-slate-200/60 border border-slate-300/70 p-3.5 rounded-xl text-center">
          <p className="text-xs font-semibold text-slate-600 leading-snug">
            Las tasas de cambio que se muestran aquí son actualizadas periódicamente acorde a su valor real.
          </p>
        </div>
      </main>
    </div>
  );
};

export default RatesPage;