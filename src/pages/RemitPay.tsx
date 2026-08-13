// src/pages/RemitPay.tsx
import React, { useState, useEffect } from 'react';
import '../styles/RemitPay.css';
import { useNavigate } from 'react-router-dom';

// ======================== TIPOS ========================
type RateKey = 'cup_cash' | 'cup_transfer' | 'usd_cash' | 'clasica';

interface Rate {
  rate: number;
  currency: string;
  name: string;
  isTransfer: boolean;
}

// ======================== DATOS ESTÁTICOS ========================
const rates: Record<RateKey, Rate> = {
  cup_cash: { rate: 675, currency: 'CUP', name: 'en efectivo', isTransfer: false },
  cup_transfer: { rate: 998, currency: 'CUP', name: 'vía transferencia bancaria', isTransfer: true },
  usd_cash: { rate: 1.0, currency: 'USD', name: 'en efectivo USD', isTransfer: false },
  clasica: { rate: 1.0, currency: 'USD', name: 'en Tarjeta Clásica USD', isTransfer: true },
};

const cubaProvincesAndMunicipalities: Record<string, string[]> = {
  "Pinar del Río": ["Pinar del Río", "Consolación del Sur", "Viñales", "Sandino", "Los Palacios", "San Juan y Martínez", "San Luis", "Guane", "Mantua", "Minas de Matahambre", "La Palma"],
  "Artemisa": ["Artemisa", "Guanajay", "Mariel", "Bauta", "San Antonio de los Baños", "Güira de Melena", "Alquízar", "Caimito", "Bahía Honda", "San Cristóbal", "Candelaria"],
  "La Habana": ["Arroyo Naranjo", "Boyeros", "Centro Habana", "Cerro", "Cotorro", "Diez de Octubre", "Guanabacoa", "Habana del Este (Alamar)", "Habana Vieja", "La Lisa", "Marianao", "Playa", "Plaza de la Revolución", "Regla", "San Miguel del Padrón"],
  "Mayabeque": ["San José de las Lajas", "Güines", "Madruga", "Jaruco", "Santa Cruz del Norte", "Batabanó", "Quivicán", "Melena del Sur", "Nueva Paz", "San Nicolás", "Bejucal"],
  "Matanzas": ["Matanzas", "Cárdenas (Varadero)", "Colón", "Jagüey Grande", "Jovellanos", "Martí", "Pedro Betancourt", "Limonar", "Unión de Reyes", "Ciénaga de Zapata", "Calimete", "Los Arabos"],
  "Cienfuegos": ["Cienfuegos", "Rodas", "Cruces", "Palmira", "Lajas", "Abreus", "Aguada de Pasajeros", "Cumanayagua"],
  "Villa Clara": ["Santa Clara", "Placetas", "Camajuaní", "Remedios", "Sagua la Grande", "Caibarién", "Ranchuelo", "Santo Domingo", "Manicaragua", "Cifuentes", "Corralillo", "Encrucijada", "Quemado de Güines"],
  "Sancti Spíritus": ["Sancti Spíritus", "Trinidad", "Cabaiguán", "Yaguajay", "Jatibonico", "Taguasco", "Fomento", "La Sierpe"],
  "Ciego de Ávila": ["Ciego de Ávila", "Morón", "Chambas", "Ciro Redondo", "Baraguá", "Venezuela", "Majagua", "Florencia", "Primero de Enero", "Bolivia"],
  "Camagüey": ["Camagüey", "Florida", "Nuevitas", "Guáimaro", "Sibanicú", "Esmeralda", "Sierra de Cubitas", "Minas", "Vertientes", "Jimaguayú", "Najasa", "Santa Cruz del Sur", "Céspedes"],
  "Las Tunas": ["Las Tunas", "Puerto Padre", "Amancio", "Colombia", "Jesús Menéndez", "Jobabo", "Majibacoa", "Manatí"],
  "Holguín": ["Holguín", "Banes", "Gibara", "Mayarí", "Moa", "Sagua de Tánamo", "Calixto García", "Cacocum", "Urbano Noris", "Cueto", "Antilla", "Báguanos", "Frank País", "Rafael Freyre"],
  "Granma": ["Bayamo", "Manzanillo", "Jiguaní", "Niquero", "Campechuela", "Media Luna", "Bartolomé Masó", "Buey Arriba", "Guisa", "Río Cauto", "Yara", "Pilón", "Cauto Cristo"],
  "Santiago de Cuba": ["Santiago de Cuba", "Palma Soriano", "Contramaestre", "San Luis", "Songo - La Maya", "El Cobre", "Mella", "Tercer Frente", "Guamá", "Segundo Frente"],
  "Guantánamo": ["Guantánamo", "Baracoa", "Niceto Pérez", "El Salvador", "Manuel Tames", "Yateras", "San Antonio del Sur", "Imías", "Maisí", "Caimanera"],
  "Isla de la Juventud": ["Nueva Gerona", "La Fe", "La Demajagua"],
};

// ======================== COMPONENTE ========================
const RemitPay: React.FC = () => {
  // ======== ESTADOS PRINCIPALES ========
  const [amount, setAmount] = useState<number>(100);
  const [selectedMethod, setSelectedMethod] = useState<RateKey>('cup_cash');
  const [view, setView] = useState<'calculator' | 'checkout'>('calculator');
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [showInvoice, setShowInvoice] = useState<boolean>(false);

  // ======== DATOS DEL FORMULARIO (Paso 1) ========
  const [recName, setRecName] = useState<string>('');
  const [recLastname, setRecLastname] = useState<string>('');
  const [recCI, setRecCI] = useState<string>('');
  const [recFullNameCard, setRecFullNameCard] = useState<string>('');

  // ======== DATOS DEL FORMULARIO (Paso 2) ========
  const [province, setProvince] = useState<string>('La Habana');
  const [municipality, setMunicipality] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [bankSelect, setBankSelect] = useState<string>('BPA - Banco Popular de Ahorro');
  const [cardNumber, setCardNumber] = useState<string>('');

  // ======== DATOS DEL FORMULARIO (Paso 3) ========
  const [recPhone, setRecPhone] = useState<string>('');

  // ======== DATOS PARA DESGLOSE ========
  const [fee, setFee] = useState<number>(0);
  const [netAmount, setNetAmount] = useState<number>(100);
  const [receivedAmount, setReceivedAmount] = useState<number>(0);
  const [rateLabel, setRateLabel] = useState<string>('Tasa: 675 CUP/USD');
  const [receiveCurrency, setReceiveCurrency] = useState<string>('CUP');
  const [orderId, setOrderId] = useState<string>('#REM-2026-8891');
  const navigate = useNavigate();
  // ======== EFECTO PARA CALCULAR AL CAMBIAR MONTO O MÉTODO ========
  useEffect(() => {
    calculateRemittance();
  }, [amount, selectedMethod]);

  // ======== FUNCIONES DE CÁLCULO ========
  const calculateRemittance = (): void => {
    const inputAmount = Number(amount) || 0;
    const currentData = rates[selectedMethod];
    const feeValue = 0;
    const net = Math.max(0, inputAmount - feeValue);
    const totalReceived = net * currentData.rate;

    setFee(feeValue);
    setNetAmount(net);
    setReceivedAmount(totalReceived);
    setRateLabel(`Tasa: ${currentData.rate} ${currentData.currency}/USD`);
    setReceiveCurrency(currentData.currency);
  };

  // ======== SELECCIÓN DE MÉTODO ========
  const selectMethod = (methodKey: RateKey): void => {
    setSelectedMethod(methodKey);
  };

  // ======== NAVEGACIÓN DE PASOS ========
  const goToStep = (step: number): void => {
    const isTransfer = rates[selectedMethod].isTransfer;

    if (step === 2) {
      if (isTransfer) {
        if (!recFullNameCard.trim()) {
          alert('Por favor, ingresa el Nombre y Apellidos completos del titular de la tarjeta.');
          return;
        }
      } else {
        if (!recName.trim() || !recLastname.trim() || recCI.length < 11) {
          alert('Por favor, ingresa Nombre, Apellidos y un Carnet de Identidad válido de 11 dígitos.');
          return;
        }
      }
    }

    if (step === 3) {
      if (isTransfer) {
        if (cardNumber.trim().length < 16) {
          alert('Por favor, ingresa un número de tarjeta válido de 16 dígitos.');
          return;
        }
      } else {
        if (!address.trim()) {
          alert('Por favor, ingresa la dirección particular exacta de entrega.');
          return;
        }
      }
    }

    setCurrentStep(step);
  };

  // ======== CAMBIAR VISTA ========
  const switchToCheckoutView = (): void => {
    if (amount < 40) {
      alert('El monto mínimo para enviar remesas es $40 USD.');
      return;
    }
    setView('checkout');
    setShowInvoice(false);
    setCurrentStep(1);
    window.scrollTo(0, 0);
  };

  const switchToCalcView = (): void => {
    setView('calculator');
    window.scrollTo(0, 0);
  };

  // ======== ACTUALIZAR MUNICIPIOS AL CAMBIAR PROVINCIA ========
  useEffect(() => {
    const munis = cubaProvincesAndMunicipalities[province] || [];
    if (munis.length > 0 && !munis.includes(municipality)) {
      setMunicipality(munis[0]);
    }
  }, [province]);

  // ======== GENERAR FACTURA ========
  const generateInvoice = (): void => {
    const phone = recPhone.trim();
    if (!phone || phone.length < 8) {
      alert('Por favor, ingresa un número de teléfono celular válido de 8 dígitos (+53) para confirmar la transferencia.');
      return;
    }

    const randomID = Math.floor(1000 + Math.random() * 9000);
    const newOrderId = `#REM-2026-${randomID}`;
    setOrderId(newOrderId);
    setShowInvoice(true);
    window.scrollTo(0, 0);
  };

  const backToSteps = (): void => {
    setShowInvoice(false);
  };

const executeFinalPayment = (): void => {
    navigate('/portal');
  };

  // ======== OBTENER LISTA DE MUNICIPIOS ========
  const getMunicipalities = (): string[] => {
    return cubaProvincesAndMunicipalities[province] || [];
  };

  // ======== RENDER ========
  const isTransfer = rates[selectedMethod].isTransfer;
  const currentData = rates[selectedMethod];

  // ============================================================
  // VISTA CALCULADORA
  // ============================================================
  if (view === 'calculator') {
    return (
      <main className="min-h-screen flex items-center justify-center py-8 px-4 bg-gradient-to-b from-blue-50/70 via-white to-brand-lightBg">
        <div className="max-w-7xl mx-auto w-full">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Hero Text */}
            <div className="lg:col-span-5 text-center lg:text-left">
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 mb-6">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold shadow-sm">
                  <i className="fa-solid fa-shield-halved text-emerald-600"></i> Seguro
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-brand-blue border border-blue-200 text-xs font-extrabold shadow-sm">
                  <i className="fa-solid fa-bolt text-brand-blue"></i> Rápido
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-300 text-xs font-extrabold shadow-sm">
                  <i className="fa-solid fa-clock text-amber-600"></i> Menos de 24 horas
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl font-black text-brand-darkBlue tracking-tight leading-[1.12] mb-4">
                Envía remesas a Cuba <span className="text-brand-blue">al instante.</span>
              </h1>
              <p className="text-sm text-slate-600 font-medium leading-relaxed max-w-lg mx-auto lg:mx-0">
                Envíos directos a cuentas bancarias de tarjetas CUP / Clásicas o entregas en efectivo a domicilio en toda Cuba.
              </p>
            </div>

            {/* Calculadora */}
            <div className="lg:col-span-7">
              <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-2xl shadow-blue-900/10 border border-slate-200/90 relative">
                <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
                  <div>
                    <h3 className="text-xl font-black text-brand-darkBlue flex items-center gap-2">
                      <i className="fa-solid fa-paper-plane text-brand-blue"></i> Envía hoy recibe hoy
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold mt-0.5">Cálculo transparente sin costos ocultos</p>
                  </div>
                </div>

                <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
                  {/* Monto */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider">
                        Monto a Enviar (USD)
                      </label>
                      <span className="text-xs font-extrabold text-slate-500">Mínimo $40 USD</span>
                    </div>
                    <div className="relative flex items-center">
                      <span className="absolute left-4 font-black text-2xl text-slate-400">$</span>
                      <input
                        type="number"
                        value={amount}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setAmount(parseFloat(e.target.value) || 0)
                        }
                        min={40}
                        className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl py-3 pl-10 pr-28 font-black text-2xl text-brand-darkBlue focus:outline-none focus:border-brand-blue focus:bg-white transition-all shadow-inner"
                      />
                      <div className="absolute right-3 flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm">
                        <span className="text-lg">💵</span>
                        <span className="font-black text-xs text-slate-700">USD</span>
                      </div>
                    </div>

                    <div className="mt-3 p-3.5 rounded-2xl bg-amber-50 border border-amber-200/90 flex items-center gap-3 shadow-sm">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center flex-shrink-0 text-amber-600">
                        <i className="fa-solid fa-gift text-lg"></i>
                      </div>
                      <p className="text-xs font-bold text-amber-900 leading-snug">
                        ¡Regalo especial! Comisión en esta primera remesa: <span className="text-emerald-600 font-extrabold uppercase">0%</span>.
                      </p>
                    </div>
                  </div>

                  {/* Selector de Opciones */}
                  <div>
                    <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-2">
                      Selecciona Método de Recepción en Cuba
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      {Object.keys(rates).map((key) => {
                        const k = key as RateKey;
                        const labelMap: Record<RateKey, string> = {
                          cup_cash: 'CUP Efectivo',
                          cup_transfer: 'CUP Transf.',
                          usd_cash: 'USD Efectivo',
                          clasica: 'T. Clásica',
                        };
                        const iconMap: Record<RateKey, string> = {
                          cup_cash: 'fa-money-bill-wave text-emerald-600',
                          cup_transfer: 'fa-building-columns text-purple-600',
                          usd_cash: 'fa-hand-holding-dollar text-amber-600',
                          clasica: 'fa-credit-card text-sky-600',
                        };
                        const rateInfo = rates[k];
                        return (
                          <button
                            key={k}
                            type="button"
                            onClick={() => selectMethod(k)}
                            className={`method-card border-2 p-3 rounded-2xl text-left flex flex-col justify-between h-20 transition-all ${
                              selectedMethod === k ? 'selected' : 'border-slate-200'
                            }`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <span className="font-extrabold text-xs text-slate-800">{labelMap[k]}</span>
                              <i className={`fa-solid ${iconMap[k]} text-xs`}></i>
                            </div>
                            <div className="text-xs font-bold text-slate-700">
                              1 USD = <span className="font-black text-sm">{rateInfo.rate} {rateInfo.currency}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Panel Desglose */}
                  <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-brand-darkBlue rounded-2xl p-5 text-white shadow-xl space-y-3">
                    <div className="space-y-2 text-xs text-slate-300 border-b border-slate-700/80 pb-3">
                      <div className="flex justify-between items-center">
                        <span>Monto Enviado:</span>
                        <span className="font-bold text-white">${amount.toFixed(2)} USD</span>
                      </div>
                      <div className="flex justify-between items-center text-emerald-400">
                        <span>Comisión 1ª Remesa (0%):</span>
                        <span className="font-bold">${fee.toFixed(2)} USD</span>
                      </div>
                      <div className="flex justify-between items-center font-extrabold text-white text-sm pt-1">
                        <span>Monto Neto a Convertir:</span>
                        <span className="text-emerald-400">${netAmount.toFixed(2)} USD</span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Recibe en Cuba</span>
                        <span className="text-[11px] font-black bg-white/15 px-2.5 py-0.5 rounded-md text-white">{rateLabel}</span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <div className="text-4xl font-black text-amber-400 tracking-tight">
                          {receivedAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <span className="font-black text-xl text-white">{receiveCurrency}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={switchToCheckoutView}
                    className="w-full bg-gradient-to-r from-brand-green to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-emerald-600/25 text-base flex items-center justify-center gap-3 active:scale-[0.99]"
                  >
                    <i className="fa-solid fa-arrow-right text-white"></i> <span>CONTINUAR CON LOS DATOS</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // ============================================================
  // VISTA CHECKOUT
  // ============================================================
  return (
    <section className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-brand-darkBlue text-white py-4 px-4 sm:px-8 border-b border-slate-800 sticky top-0 z-30 shadow-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={switchToCalcView}
            className="flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-xl transition-all"
          >
            <i className="fa-solid fa-arrow-left"></i> <span>Volver a la Calculadora</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-brand-blue/20 flex items-center justify-center text-brand-blue">
              <i className="fa-solid fa-lock text-sm"></i>
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-extrabold leading-tight">Proceso de Pago Seguro 256-bit</p>
              <p className="text-[10px] text-slate-400">Tus datos están protegidos end-to-end</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-grow py-8 px-4 max-w-4xl mx-auto w-full">
        {!showInvoice ? (
          <div className="bg-white rounded-3xl shadow-xl border border-slate-200/80 p-6 sm:p-10">
            {/* Indicador de 3 Pasos */}
            <div className="mb-10 max-w-md mx-auto">
              <div className="flex items-center justify-between relative">
                <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 flex items-center justify-between px-6 -z-0">
                  <div
                    className={`w-1/2 border-t-2 border-dashed transition-colors duration-300 ${
                      currentStep > 1 ? 'border-emerald-500' : 'border-slate-300'
                    }`}
                  ></div>
                  <div
                    className={`w-1/2 border-t-2 border-dashed transition-colors duration-300 ${
                      currentStep > 2 ? 'border-emerald-500' : 'border-slate-300'
                    }`}
                  ></div>
                </div>

                {[1, 2, 3].map((step) => {
                  let className =
                    'w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 relative z-10 font-black text-base';
                  if (currentStep === step) {
                    className += ' bg-brand-blue text-white scale-110';
                  } else if (currentStep > step) {
                    className += ' bg-emerald-500 text-white';
                  } else {
                    className += ' bg-slate-200 text-slate-500';
                  }
                  return (
                    <div key={step} className={className}>
                      {currentStep > step ? <i className="fa-solid fa-check"></i> : step}
                    </div>
                  );
                })}
              </div>
            </div>

            <form onSubmit={(e) => e.preventDefault()}>
              {/* PASO 1 */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <div className="border-b border-slate-200 pb-4">
                    <h2 className="text-xl font-black text-brand-darkBlue flex items-center gap-2">
                      <i
                        className={`fa-solid ${isTransfer ? 'fa-user' : 'fa-user-check'} text-brand-blue`}
                      ></i>
                      {isTransfer ? 'Titular de la Tarjeta' : 'Datos del Receptor'}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      {isTransfer
                        ? 'Nombre del titular registrado en la tarjeta de recepción en Cuba.'
                        : 'Escribe los datos de la persona que recibirá la remesa.'}
                    </p>
                  </div>

                  {isTransfer ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Nombre y Apellidos Completos del Titular de la Tarjeta *
                        </label>
                        <input
                          type="text"
                          value={recFullNameCard}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setRecFullNameCard(e.target.value)
                          }
                          placeholder="Ej. Carlos Manuel Rodríguez Pérez"
                          className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-brand-blue focus:bg-white transition-all"
                        />
                        <p className="text-xs font-semibold text-slate-500 mt-1.5">
                          Escribe el nombre exactamente como está registrado en la cuenta bancaria.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                            Nombre(s) del Receptor *
                          </label>
                          <input
                            type="text"
                            value={recName}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                              setRecName(e.target.value)
                            }
                            placeholder="Ej. Carlos Manuel"
                            className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-brand-blue focus:bg-white transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                            Apellidos del Receptor *
                          </label>
                          <input
                            type="text"
                            value={recLastname}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                              setRecLastname(e.target.value)
                            }
                            placeholder="Ej. Rodríguez Pérez"
                            className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-brand-blue focus:bg-white transition-all"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Carnet de Identidad en Cuba (11 dígitos) *
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={recCI}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                              setRecCI(e.target.value)
                            }
                            maxLength={11}
                            placeholder="Ej. 92041212840"
                            className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-sm font-mono font-bold text-slate-800 focus:outline-none focus:border-brand-blue focus:bg-white transition-all"
                          />
                          <i className="fa-solid fa-id-card absolute right-4 top-3.5 text-slate-400"></i>
                        </div>
                        <p className="text-xs font-semibold text-slate-500 mt-1.5">
                          El carnet es obligatorio para entregas físicas en efectivo para verificar identidad.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="pt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="w-full sm:w-auto bg-brand-blue hover:bg-blue-700 text-white font-extrabold px-8 py-3.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
                    >
                      <span>Siguiente</span> <i className="fa-solid fa-arrow-right"></i>
                    </button>
                  </div>
                </div>
              )}

              {/* PASO 2 */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  {isTransfer ? (
                    <div className="space-y-6">
                      <div className="border-b border-slate-200 pb-4">
                        <h2 className="text-xl font-black text-brand-darkBlue flex items-center gap-2">
                          <i className="fa-solid fa-credit-card text-brand-blue"></i> Datos Bancarios de Recepción
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                          Selecciona la entidad bancaria e ingresa los 16 dígitos de la tarjeta objetivo.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Selecciona el Banco / Entidad *
                        </label>
                        <select
                          value={bankSelect}
                          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                            setBankSelect(e.target.value)
                          }
                          className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-sm font-extrabold text-slate-800 focus:outline-none focus:border-brand-blue focus:bg-white transition-all"
                        >
                          <option value="BPA - Banco Popular de Ahorro">BPA - Banco Popular de Ahorro</option>
                          <option value="BANDEC - Banco de Crédito y Comercio">BANDEC - Banco de Crédito y Comercio</option>
                          <option value="Banco Metropolitano (La Habana)">Banco Metropolitano (La Habana)</option>
                          <option value="Tarjeta Clásica USD">Tarjeta Clásica USD</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Número de Tarjeta (16 dígitos) *
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={cardNumber}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                              setCardNumber(e.target.value.replace(/\D/g, ''))
                            }
                            maxLength={16}
                            placeholder="9225 XXXX XXXX XXXX"
                            className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-sm font-mono font-bold text-slate-800 focus:outline-none focus:border-brand-blue focus:bg-white transition-all tracking-wider"
                          />
                          <i className="fa-solid fa-credit-card absolute right-4 top-3.5 text-slate-400"></i>
                        </div>
                        <span className="text-xs text-slate-500 mt-1.5 block">
                          Ingresa únicamente números sin espacios ni guiones.
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="border-b border-slate-200 pb-4">
                        <h2 className="text-xl font-black text-brand-darkBlue flex items-center gap-2">
                          <i className="fa-solid fa-location-dot text-brand-blue"></i> Ubicación de Entrega
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                          Selecciona la provincia, municipio y dirección detallada del receptor.
                        </p>
                      </div>

                      <div className="grid sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                            País
                          </label>
                          <input
                            type="text"
                            value="Cuba 🇨🇺"
                            disabled
                            className="w-full bg-slate-100 border-2 border-slate-200 rounded-xl px-4 py-3 text-sm font-extrabold text-slate-600 cursor-not-allowed"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                            Provincia *
                          </label>
                          <select
                            value={province}
                            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                              setProvince(e.target.value)
                            }
                            className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-3 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-brand-blue focus:bg-white transition-all"
                          >
                            {Object.keys(cubaProvincesAndMunicipalities).map((prov) => (
                              <option key={prov} value={prov}>
                                {prov}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                            Municipio *
                          </label>
                          <select
                            value={municipality}
                            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                              setMunicipality(e.target.value)
                            }
                            className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-3 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-brand-blue focus:bg-white transition-all"
                          >
                            {getMunicipalities().map((mun) => (
                              <option key={mun} value={mun}>
                                {mun}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                          Dirección Exacta (Calle, Entre calles, # Casa / Apt) *
                        </label>
                        <textarea
                          value={address}
                          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                            setAddress(e.target.value)
                          }
                          rows={3}
                          placeholder="Ej. Calle 128 #22810 entre 228 y 230, Edificio 4, Apt 12"
                          className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-brand-blue focus:bg-white transition-all"
                        />
                      </div>
                    </div>
                  )}

                  <div className="pt-4 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-6 py-3.5 rounded-xl transition-all text-sm"
                    >
                      Atrás
                    </button>
                    <button
                      type="button"
                      onClick={() => goToStep(3)}
                      className="bg-brand-blue hover:bg-blue-700 text-white font-extrabold px-8 py-3.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
                    >
                      <span>Siguiente</span> <i className="fa-solid fa-arrow-right"></i>
                    </button>
                  </div>
                </div>
              )}

              {/* PASO 3 */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <div className="border-b border-slate-200 pb-4">
                    <h2 className="text-xl font-black text-brand-darkBlue flex items-center gap-2">
                      <i className="fa-solid fa-phone text-brand-blue"></i> Teléfono de Confirmación en Cuba
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Se enviará un SMS de notificación / llamada de control para confirmar la recepción exitosa.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                      Teléfono Celular del Receptor (+53) *
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-4 font-black text-base text-slate-500">+53</span>
                      <input
                        type="tel"
                        value={recPhone}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setRecPhone(e.target.value.replace(/\D/g, ''))
                        }
                        maxLength={8}
                        placeholder="51234567"
                        className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl py-3 pl-16 pr-4 text-sm font-mono font-bold text-slate-800 focus:outline-none focus:border-brand-blue focus:bg-white transition-all"
                      />
                    </div>
                    <span className="text-xs text-slate-500 mt-1.5 block">
                      Ingresa los 8 dígitos del número celular en Cuba.
                    </span>
                  </div>

                  <div className="pt-4 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-6 py-3.5 rounded-xl transition-all text-sm"
                    >
                      Atrás
                    </button>
                    <button
                      type="button"
                      onClick={generateInvoice}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-8 py-3.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
                    >
                      <i className="fa-solid fa-check"></i> <span>GENERAR RESUMEN DE PAGO</span>
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        ) : (
          // ==========================================
          // FACTURA / INVOICE
          // ==========================================
          <div>
            <div className="text-center mb-6">
              <span className="inline-block bg-amber-100 text-amber-900 border border-amber-300 font-black text-xs px-4 py-1 rounded-full uppercase tracking-wider mb-2">
                Pre-Factura / Orden de Remesa
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-brand-darkBlue">Revisa y confirma tu orden</h2>
            </div>

            <div className="notepad-paper rounded-3xl p-6 sm:p-10 border border-slate-300/80 relative notepad-top-border mb-6">
              <div className="flex items-center justify-between border-b-2 border-dashed border-amber-300 pb-4 mb-6">
                <div>
                  <span className="text-xs uppercase font-extrabold text-slate-400 block">Identificador de Remesa</span>
                  <span className="text-sm font-mono font-black text-brand-darkBlue">{orderId}</span>
                </div>
                <div className="text-right">
                  <span className="text-xs uppercase font-extrabold text-slate-400 block">Estado</span>
                  <span className="text-xs font-black text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300">
                    LISTA PARA PAGAR
                  </span>
                </div>
              </div>

              <div className="bg-amber-100/60 p-5 rounded-2xl border border-amber-300/60 mb-6">
                <p className="text-sm sm:text-base text-slate-800 font-semibold leading-relaxed">
                  {isTransfer ? (
                    <>
                      Usted va a enviar <strong className="text-brand-blue font-black">${amount.toFixed(2)} USD</strong> a Cuba.
                      Se transferirán{' '}
                      <strong className="text-emerald-700 font-black">
                        {receivedAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                        {receiveCurrency}
                      </strong>{' '}
                      directamente a la cuenta de <strong>{recFullNameCard}</strong> en la entidad{' '}
                      <strong>{bankSelect}</strong> con tarjeta <strong>#{cardNumber}</strong>.
                    </>
                  ) : (
                    <>
                      Usted va a enviar <strong className="text-brand-blue font-black">${amount.toFixed(2)} USD</strong> a Cuba.
                      Su receptor <strong className="text-slate-900 font-extrabold">
                        {recName} {recLastname}
                      </strong>{' '}
                      recibirá{' '}
                      <strong className="text-emerald-700 font-black">
                        {receivedAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                        {receiveCurrency} {currentData.name}
                      </strong>{' '}
                      en la Provincia <strong>{province}</strong>, Municipio <strong>{municipality}</strong>, dirección{' '}
                      <strong>{address}</strong>.
                    </>
                  )}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-6 text-sm">
                <div className="space-y-3">
                  <h4 className="font-black text-xs uppercase tracking-wider text-slate-400 border-b pb-1">
                    Datos del Titular / Receptor
                  </h4>

                  <div className="flex items-start gap-2.5">
                    <i className="fa-solid fa-user text-amber-700 mt-1"></i>
                    <div>
                      <span className="text-xs text-slate-500 font-bold block">Nombre Completo</span>
                      <span className="font-extrabold text-slate-800 text-base">
                        {isTransfer ? recFullNameCard : `${recName} ${recLastname}`}
                      </span>
                    </div>
                  </div>

                  {!isTransfer && (
                    <div className="flex items-start gap-2.5">
                      <i className="fa-solid fa-id-card text-amber-700 mt-1"></i>
                      <div>
                        <span className="text-xs text-slate-500 font-bold block">Carnet de Identidad</span>
                        <span className="font-mono font-extrabold text-slate-800">{recCI}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-2.5">
                    <i className="fa-solid fa-phone text-amber-700 mt-1"></i>
                    <div>
                      <span className="text-xs text-slate-500 font-bold block">Teléfono de Confirmación</span>
                      <span className="font-mono font-extrabold text-slate-800">+53 {recPhone}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-black text-xs uppercase tracking-wider text-slate-400 border-b pb-1">
                    {isTransfer ? 'Datos del Depósito Bancario' : 'Destino de la Remesa'}
                  </h4>

                  {isTransfer ? (
                    <>
                      <div className="flex items-start gap-2.5">
                        <i className="fa-solid fa-building-columns text-amber-700 mt-1"></i>
                        <div>
                          <span className="text-xs text-slate-500 font-bold block">Banco Emisor</span>
                          <span className="font-bold text-slate-800">{bankSelect}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <i className="fa-solid fa-credit-card text-amber-700 mt-1"></i>
                        <div>
                          <span className="text-xs text-slate-500 font-bold block">Número de Tarjeta</span>
                          <span className="font-mono font-extrabold text-slate-800 tracking-wider">
                            {cardNumber.replace(/(\d{4})/g, '$1 ').trim()}
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-start gap-2.5">
                        <i className="fa-solid fa-map-location-dot text-amber-700 mt-1"></i>
                        <div>
                          <span className="text-xs text-slate-500 font-bold block">Provincia / Municipio</span>
                          <span className="font-bold text-slate-800">
                            Provincia {province}, Municipio {municipality}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <i className="fa-solid fa-house text-amber-700 mt-1"></i>
                        <div>
                          <span className="text-xs text-slate-500 font-bold block">Dirección Particular</span>
                          <span className="font-bold text-slate-800 leading-snug">{address}</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="border-t-2 border-dashed border-amber-300 mt-8 pt-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-sm">
                <span className="text-slate-500 font-bold">
                  Comisión Aplicada: <span className="text-emerald-700 font-black">$0.00 USD (0% Oferta)</span>
                </span>
                <span className="text-brand-darkBlue font-black text-lg">
                  Total a cobrar: <span className="text-brand-blue text-xl font-black">${amount.toFixed(2)} USD</span>
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                type="button"
                onClick={executeFinalPayment}
                className="w-full bg-gradient-to-r from-brand-green to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-emerald-600/25 text-base flex items-center justify-center gap-3 active:scale-[0.99]"
              >
                <i className="fa-solid fa-bolt text-amber-300"></i> <span>PAGAR REMESA</span>
              </button>
              <button
                type="button"
                onClick={backToSteps}
                className="w-full sm:w-1/3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-4 rounded-2xl transition-all text-sm flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-pen"></i> <span>Editar Datos</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default RemitPay;