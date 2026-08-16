// src/pages/HomePage.tsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom'; // ← importar useNavigate
import '../styles/HomePage.css';

// ======================== TIPOS ========================
type RateKey = 'cup_cash' | 'cup_transfer' | 'usd_cash' | 'clasica';
type ServiceTab = 'remesas' | 'recargas' | 'combos';
type AuthView = 'register' | 'login';

interface Rate {
  rate: number;
  currency: string;
  name: string;
  desc: string;
}

interface CartItem {
  id: string;
  type: 'combo';
  name: string;
  details: string;
  priceUSD: number;
  image: string;
}

// ======================== DATOS ESTÁTICOS ========================
const RATES: Record<RateKey, Rate> = {
  cup_cash: {
    rate: 675,
    currency: 'CUP',
    name: 'CUP Efectivo',
    desc: 'Entrega en mano en efectivo (Pesos Cubanos) en la puerta.',
  },
  cup_transfer: {
    rate: 998,
    currency: 'CUP',
    name: 'CUP Transferencia',
    desc: 'Transferencia bancaria inmediata en CUP a cuenta en Cuba.',
  },
  usd_cash: {
    rate: 1.0,
    currency: 'USD',
    name: 'USD Efectivo',
    desc: 'Entrega directa de dólares físicos en efectivo en domicilio.',
  },
  clasica: {
    rate: 1.0,
    currency: 'Tarjeta Clásica',
    name: 'Tarjeta Clásica',
    desc: 'Recarga directa a Tarjeta Clásica en dólares USD.',
  },
};

const REMITTANCE_FEE_PERCENT = 0.04;
const RECHARGE_FEE_PERCENT = 0.03;
const RECHARGE_RATE_CUP = 46;

// ======================== COMPONENTE ========================
const HomePage: React.FC = () => {
  const navigate = useNavigate(); // ← hook para navegar

  // ======== ESTADOS PRINCIPALES ========
  const [currentTab, setCurrentTab] = useState<ServiceTab>('remesas');
  const [currentMethod, setCurrentMethod] = useState<RateKey>('cup_cash');
  const [amount, setAmount] = useState<number>(100);
  const [currentUser, setCurrentUser] = useState<{ name?: string; phone: string } | null>(null);

  // ======== ESTADOS DE UI ========
  const [showSecurityModal, setShowSecurityModal] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authView, setAuthView] = useState<AuthView>('register');
  const [showRemittanceModal, setShowRemittanceModal] = useState<boolean>(false);
  const [showCartDrawer, setShowCartDrawer] = useState<boolean>(false);

  // ======== ESTADOS DE AUTENTICACIÓN (mock) ========
  const [regName, setRegName] = useState<string>('');
  const [regPhone, setRegPhone] = useState<string>('');
  const [regPass, setRegPass] = useState<string>('');
  const [regPassConfirm, setRegPassConfirm] = useState<string>('');
  const [regTerms, setRegTerms] = useState<boolean>(false);
  const [loginPhone, setLoginPhone] = useState<string>('');
  const [loginPass, setLoginPass] = useState<string>('');

  // ======== ESTADOS DE CÁLCULO ========
  const [feeUSD, setFeeUSD] = useState<number>(0);
  const [netUSD, setNetUSD] = useState<number>(0);
  const [receiveAmount, setReceiveAmount] = useState<number>(0);
  const [receiveCurrency, setReceiveCurrency] = useState<string>('CUP');
  const [rateLabel, setRateLabel] = useState<string>('Tasa: 1 USD = 675 CUP');
  const [methodDesc, setMethodDesc] = useState<string>(
    'Entrega en mano en efectivo (Pesos Cubanos) en la puerta.'
  );
  const [receiveTitle, setReceiveTitle] = useState<string>('Recibe en Cuba');

  // ======== CARRITO ========
  const [cart, setCart] = useState<CartItem[]>([]);

  // ======== REFS PARA MODALES ========
  const securityModalRef = useRef<HTMLDivElement>(null);
  const authModalRef = useRef<HTMLDivElement>(null);
  const remittanceModalRef = useRef<HTMLDivElement>(null);
  const cartDrawerRef = useRef<HTMLDivElement>(null);

  // ======== EFECTOS ========
  useEffect(() => {
    if (currentTab === 'remesas') {
      calculateRemittance();
    } else if (currentTab === 'recargas') {
      calculateRecarga();
    }
  }, [currentTab, currentMethod, amount]);

  // ======== FUNCIONES DE CÁLCULO ========
  const calculateRemittance = () => {
    if (currentTab !== 'remesas') return;
    const usdAmount = Math.max(0, amount);
    const fee = usdAmount * REMITTANCE_FEE_PERCENT;
    const net = Math.max(0, usdAmount - fee);
    const method = RATES[currentMethod] || RATES.cup_cash;
    const receive = net * method.rate;

    setFeeUSD(fee);
    setNetUSD(net);
    setReceiveAmount(receive);
    setReceiveCurrency(method.currency);
    setRateLabel(`Tasa: 1 USD = ${method.rate} ${method.currency}`);
    setMethodDesc(method.desc);
    setReceiveTitle('Recibe en Cuba');
  };

  const calculateRecarga = () => {
    if (currentTab !== 'recargas') return;
    const usdAmount = Math.max(0, amount);
    const fee = usdAmount * RECHARGE_FEE_PERCENT;
    const totalCharge = usdAmount + fee;
    const cupBalance = usdAmount * RECHARGE_RATE_CUP;

    setFeeUSD(fee);
    setNetUSD(totalCharge);
    setReceiveAmount(cupBalance);
    setReceiveCurrency('CUP');
    setRateLabel('🎁 Promoción Cubacel activa');
    setMethodDesc('Recarga directa de Saldo móvil a tasa de 1 USD = 46 CUP.');
    setReceiveTitle('Saldo Móvil Recibido');
  };

  // ======== HANDLERS DE TABS ========
  const handleTabChange = (tab: ServiceTab) => {
    setCurrentTab(tab);
    if (tab === 'combos') {
      document.getElementById('combos')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      const min = tab === 'remesas' ? 10 : 20;
      if (amount < min) setAmount(min);
    }
  };

  // ======== HANDLER DE MÉTODO ========
  const handleMethodSelect = (methodKey: RateKey) => {
    setCurrentMethod(methodKey);
  };

  // ======== HANDLER DE MONTO ========
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value) || 0;
    setAmount(val);
  };

  // ======== AUTENTICACIÓN MODIFICADA ========
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regPhone || !regPass || regPass !== regPassConfirm || !regTerms) {
      alert('Por favor completa todos los campos correctamente.');
      return;
    }
    setCurrentUser({ name: regName, phone: '+1 ' + regPhone });
    setShowAuthModal(false);
    // Resetear campos
    setRegName('');
    setRegPhone('');
    setRegPass('');
    setRegPassConfirm('');
    setRegTerms(false);
    // Redirigir al Dashboard
    navigate('/dashboard');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginPhone || !loginPass) {
      alert('Por favor ingresa tu número y contraseña.');
      return;
    }
    setCurrentUser({ phone: '+1 ' + loginPhone });
    setShowAuthModal(false);
    setLoginPhone('');
    setLoginPass('');
    // Redirigir al Dashboard
    navigate('/dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  // ======== MODALES ========
  const openSecurityModal = () => setShowSecurityModal(true);
  const closeSecurityModal = () => setShowSecurityModal(false);

  const openAuthModal = (view: AuthView = 'register') => {
    setAuthView(view);
    setShowAuthModal(true);
  };
  const closeAuthModal = () => setShowAuthModal(false);

  const openRemittanceModal = () => setShowRemittanceModal(true);
  const closeRemittanceModal = () => setShowRemittanceModal(false);

  const toggleCartDrawer = (forceOpen?: boolean) => {
    if (forceOpen !== undefined) {
      setShowCartDrawer(forceOpen);
    } else {
      setShowCartDrawer((prev) => !prev);
    }
  };

  // ======== HANDLER DE PAGO DIRECTO ========
  const handleDirectPayment = () => {
    if (!currentUser) {
      openSecurityModal();
      return;
    }
    const minAmount = currentTab === 'remesas' ? 10 : 20;
    if (amount < minAmount) {
      alert(`El monto mínimo es $${minAmount} USD.`);
      return;
    }
    openRemittanceModal();
  };

  const confirmRemittancePayment = () => {
    alert('Pago procesado exitosamente (simulación).');
    closeRemittanceModal();
  };

  // ======== CARRITO ========
  const addComboToCart = (comboName: string, priceUSD: number, image: string) => {
    if (!currentUser) {
      openSecurityModal();
      return;
    }
    const newItem: CartItem = {
      id: 'combo-' + Date.now(),
      type: 'combo',
      name: comboName,
      details: 'Combo de Alimentos / Entrega a domicilio',
      priceUSD,
      image,
    };
    setCart((prev) => [...prev, newItem]);
    toggleCartDrawer(true);
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const processCheckout = () => {
    if (cart.length === 0) return;
    alert('Procesando pedido de combos...');
    setCart([]);
    toggleCartDrawer(false);
  };

  // ======== RENDER ========
  const isRemesas = currentTab === 'remesas';

  const totalCartUSD = cart.reduce((sum, item) => sum + item.priceUSD, 0);

  // ============================================================
  // RENDER PRINCIPAL
  // ============================================================
  return (
    <div className="font-sans bg-brand-lightBg text-slate-800 antialiased selection:bg-brand-accent selection:text-white relative min-h-screen pb-12">
      {/* HEADER / NAVBAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2.5">
            <div className="w-11 h-11 bg-gradient-to-tr from-brand-blue to-blue-600 rounded-2xl flex items-center justify-center text-white font-extrabold text-2xl shadow-lg shadow-brand-blue/30">
              R
            </div>
            <span className="text-2xl font-black tracking-tight text-brand-darkBlue">
              Remit<span className="text-brand-blue">Pay</span>
            </span>
          </a>

          {/* Navegación escritorio */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-600">
            <button
              onClick={() => handleTabChange('remesas')}
              className="hover:text-brand-blue transition-colors flex items-center gap-1.5"
            >
              <i className="fa-solid fa-money-bill-transfer text-brand-blue/80"></i> Enviar Dinero
            </button>
            <button
              onClick={() => handleTabChange('combos')}
              className="hover:text-brand-blue transition-colors flex items-center gap-1.5"
            >
              <i className="fa-solid fa-box-open text-brand-blue/80"></i> Combos de Alimentos
            </button>
            <a href="#nosotros" className="hover:text-brand-blue transition-colors">
              ¿Por qué RemitPay?
            </a>
            <a href="#testimonios" className="hover:text-brand-blue transition-colors">
              Opiniones
            </a>
          </nav>

          {/* Botones de acción */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {!currentUser ? (
              <>
                <button
                  onClick={() => openAuthModal('login')}
                  className="relative group p-2.5 rounded-2xl bg-blue-50/80 border border-blue-100 hover:bg-brand-blue text-brand-blue hover:text-white transition-all shadow-sm hover:shadow-md hover:scale-105"
                >
                  <svg
                    className="w-6 h-6 transition-transform group-hover:scale-110"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l3 3m0 0l-3 3m3-3H3.75"
                    />
                  </svg>
                  <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-lg">
                    Iniciar Sesión
                  </span>
                </button>
                <button
                  onClick={() => openAuthModal('register')}
                  className="bg-gradient-to-r from-brand-blue to-blue-600 hover:from-blue-700 hover:to-brand-darkBlue text-white px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition-all shadow-md shadow-brand-blue/20 hover:scale-[1.02] flex items-center gap-1.5"
                >
                  <i className="fa-solid fa-user-plus"></i>
                  <span>Registro</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-2xl border border-slate-200">
                <i className="fa-solid fa-circle-user text-brand-blue text-lg"></i>
                <span className="text-xs font-extrabold text-slate-800">
                  {currentUser.name || currentUser.phone}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-xs text-red-500 font-bold hover:underline ml-1"
                >
                  <i className="fa-solid fa-right-from-bracket"></i>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION CON TABS */}
      <section
        id="remesas"
        className="relative py-6 lg:py-10 overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-brand-lightBg min-h-[calc(100vh-80px)] flex items-center"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Texto Hero */}
            <div className="lg:col-span-5 text-center lg:text-left">
              <div className="flex items-center justify-center lg:justify-start mb-4">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500/10 via-amber-400/20 to-amber-500/10 text-amber-900 border border-amber-300 text-xs font-extrabold animate-bounce shadow-sm">
                  <svg
                    className="w-4 h-4 text-amber-600"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M20 6h-3.17c.07-.32.17-.65.17-1 0-1.66-1.34-3-3-3-1.28 0-2.37.81-2.8 1.96H12a2.98 2.98 0 0 0-2.8-1.96c-1.66 0-3 1.34-3 3 0 .35.1.68.17 1H3c-1.1 0-2 .9-2 2v3c0 .55.45 1 1 1h1v8c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-8h1c.55 0 1-.45 1-1V8c0-1.1-.9-2-2-2zM11 4c0-.55.45-1 1-1s1 .45 1 1-.45 1-1 1h-1V4zm-5 0c0-.55.45-1 1-1s1 .45 1 1-.45 1-1 1H6V4zm13 14H5V11h14v7zm1-9H4V8h16v1z" />
                  </svg>
                  <span>0% de Comisión en tu 1ª Remesa</span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-brand-darkBlue tracking-tight leading-[1.15] mb-4">
                Envía remesas a Cuba <span className="text-brand-blue">al instante.</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-600 mb-6 font-medium leading-relaxed">
                Selecciona el servicio que necesitas, calcula el monto con tasa en vivo y
                completa tu envío de forma rápida y segura.
              </p>

              {/* Tabs */}
              <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-200/80 rounded-2xl border border-slate-300/70 max-w-md mx-auto lg:mx-0 shadow-inner">
                {(['remesas', 'recargas', 'combos'] as ServiceTab[]).map((tab) => {
                  const iconMap: Record<ServiceTab, string> = {
                    remesas: 'fa-money-bill-transfer',
                    recargas: 'fa-mobile-screen-button',
                    combos: 'fa-box-open',
                  };
                  const labelMap: Record<ServiceTab, string> = {
                    remesas: 'Remesas',
                    recargas: 'Recargas',
                    combos: 'Combos',
                  };
                  return (
                    <button
                      key={tab}
                      onClick={() => handleTabChange(tab)}
                      className={`tab-btn py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 ${
                        currentTab === tab
                          ? 'active bg-brand-blue text-white shadow-md shadow-brand-blue/25'
                          : 'bg-transparent text-slate-700 hover:text-brand-blue'
                      }`}
                    >
                      <i className={`fa-solid ${iconMap[tab]}`}></i>
                      <span>{labelMap[tab]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Calculadora */}
            <div className="lg:col-span-7">
              <div className="glass-card rounded-3xl p-5 sm:p-6 shadow-2xl shadow-blue-900/10 border border-slate-200/90 relative">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
                  <div>
                    <h3 className="text-lg font-black text-brand-darkBlue flex items-center gap-2">
                      <i className="fa-solid fa-paper-plane text-brand-blue"></i>
                      {isRemesas ? 'Envía hoy Recibes hoy' : 'Recarga de Saldo móvil'}
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold">
                      {isRemesas
                        ? 'Cálculo transparente con comisión del 4% incluida'
                        : 'Envío instantáneo de saldo y bonos a celulares en Cuba'}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wide ${
                      isRemesas
                        ? 'bg-blue-100 text-blue-800 border border-blue-200'
                        : 'bg-blue-600 text-white shadow-sm'
                    }`}
                  >
                    {isRemesas ? 'Envía hoy Recibes hoy' : 'Cubacel'}
                  </span>
                </div>

                <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                  {/* Campo Monto */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider">
                        {isRemesas ? 'Monto a Enviar (USD)' : 'Monto de Recarga (USD)'}
                      </label>
                      <span className="text-[11px] font-bold text-slate-500">
                        Mínimo ${isRemesas ? 10 : 20}
                      </span>
                    </div>
                    <div className="relative flex items-center">
                      <span className="absolute left-4 font-black text-xl text-slate-400">$</span>
                      <input
                        type="number"
                        value={amount}
                        onChange={handleAmountChange}
                        min={isRemesas ? 10 : 20}
                        className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl py-2.5 pl-9 pr-24 font-black text-xl text-brand-darkBlue focus:outline-none focus:border-brand-blue focus:bg-white transition-all shadow-inner"
                      />
                      <div className="absolute right-2.5 flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-sm">
                        <span className="text-base">🇺🇸</span>
                        <span className="font-black text-xs text-slate-700">USD</span>
                      </div>
                    </div>
                  </div>

                  {/* Selector de métodos (solo remesas) */}
                  {isRemesas && (
                    <div>
                      <label className="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-1.5">
                        Selecciona Moneda / Método de Recepción en Cuba
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-2 gap-2">
                        {(Object.keys(RATES) as RateKey[]).map((key) => {
                          const rate = RATES[key];
                          const iconMap: Record<RateKey, string> = {
                            cup_cash: 'fa-money-bill-wave text-emerald-600',
                            cup_transfer: 'fa-building-columns text-purple-600',
                            usd_cash: 'fa-hand-holding-dollar text-amber-600',
                            clasica: 'fa-id-card text-sky-600',
                          };
                          const labelMap: Record<RateKey, string> = {
                            cup_cash: 'CUP Efectivo',
                            cup_transfer: 'CUP Transf.',
                            usd_cash: 'USD Efectivo',
                            clasica: 'T. Clásica',
                          };
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => handleMethodSelect(key)}
                              className={`method-card border-2 p-2.5 rounded-xl text-left flex flex-col justify-between h-16 transition-all ${
                                currentMethod === key
                                  ? 'selected border-brand-blue bg-blue-50 shadow-md'
                                  : 'border-slate-200'
                              }`}
                            >
                              <div className="flex items-center justify-between w-full">
                                <span className="font-extrabold text-xs text-slate-800">
                                  {labelMap[key]}
                                </span>
                                <i className={`fa-solid ${iconMap[key]} text-xs`}></i>
                              </div>
                              <div className="text-[10px] font-bold text-slate-700">
                                1 USD = <span className="font-black text-xs">{rate.rate}</span>{' '}
                                {rate.currency}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Desglose */}
                  <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-brand-darkBlue rounded-2xl p-4 text-white shadow-lg space-y-3">
                    <div className="space-y-1.5 text-xs text-slate-300 border-b border-slate-700/80 pb-2.5">
                      <div className="flex justify-between items-center">
                        <span>Monto Enviado:</span>
                        <span className="font-bold text-white">
                          ${amount.toFixed(2)} USD
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-amber-300">
                        <span className="flex items-center gap-1">
                          {isRemesas
                            ? 'Comisión de Remesa (4%):'
                            : 'Comisión de Recarga (3%):'}{' '}
                          <i
                            className="fa-solid fa-circle-info text-[10px]"
                            title="Comisión administrativa de procesamiento"
                          ></i>
                        </span>
                        <span className="font-bold">
                          {isRemesas ? '-' : '+'}${feeUSD.toFixed(2)} USD
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>
                          {isRemesas ? 'Monto Neto a Convertir:' : 'Total a Pagar:'}
                        </span>
                        <span className="font-extrabold text-emerald-400">
                          ${netUSD.toFixed(2)} USD
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                          {receiveTitle}
                        </span>
                        <span className="text-[10px] font-extrabold bg-white/15 px-2 py-0.5 rounded text-white inline-flex items-center gap-1">
                          {rateLabel}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <div className="text-3xl font-black text-amber-400 tracking-tight">
                          {receiveAmount.toLocaleString('es-ES', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </div>
                        <span className="font-black text-lg text-white">
                          {receiveCurrency}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                        <i className="fa-solid fa-circle-info text-brand-accent"></i>
                        {methodDesc}
                      </p>
                    </div>
                  </div>

                  {/* Botón de pago */}
                  <button
                    type="button"
                    onClick={handleDirectPayment}
                    className="w-full bg-gradient-to-r from-brand-green to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-extrabold py-3.5 rounded-xl transition-all shadow-lg shadow-brand-green/25 text-base flex items-center justify-center gap-2 active:scale-[0.99]"
                  >
                    <i className="fa-solid fa-bolt text-amber-300"></i>
                    <span>
                      {isRemesas ? 'PAGAR REMESA AHORA' : 'RECARGAR MÓVIL AHORA'}
                    </span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN COMBOS */}
      <section id="combos" className="py-16 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-brand-blue font-extrabold text-xs uppercase tracking-wider bg-blue-50 px-3 py-1 rounded-md">
                Entregas Domicilio 24-48h
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-brand-darkBlue mt-2">
                Combos de Alimentos e Insumos
              </h2>
            </div>
            <p className="text-sm font-semibold text-slate-500 mt-2 md:mt-0 max-w-md">
              Los combos de alimentos sí se agregan al carrito de compras para que puedas
              pedir múltiples insumos.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Combo Especial Carnes',
                price: 85,
                image:
                  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600',
                badge: 'Más Vendido',
                desc: 'Pollo (10lb), Cerdo (5lb), Res picada (2lb), Aceite (1L) y Leche en polvo (1kg).',
                features: ['Entrega en La Habana y Provincias', 'Cadena de frío garantizada'],
              },
              {
                name: 'Combo Mixto Despensa',
                price: 65,
                image:
                  'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=600',
                badge: null,
                desc: 'Arroz (5lb), Frijoles negros (3lb), Café Cubita, Pasta, Aceite, Azúcar y Detergente.',
                features: ['Envío rápido directo a la casa', 'Productos de marcas reconocidas'],
              },
              {
                name: 'Combo Aseo y Salud',
                price: 45,
                image:
                  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=600',
                badge: null,
                desc: 'Jabón de baño (6ud), Champú, Pasta dental, Detergente de ropa y Desodorantes.',
                features: ['Stock garantizado disponible', 'Calidad de importación'],
              },
            ].map((combo) => (
              <div
                key={combo.name}
                className="bg-slate-50 rounded-3xl p-6 border border-slate-200/80 hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="relative rounded-2xl overflow-hidden mb-5 h-52 bg-slate-200">
                    <img
                      src={combo.image}
                      alt={combo.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {combo.badge && (
                      <span className="absolute top-3 left-3 bg-brand-green text-white text-xs font-black px-3 py-1 rounded-full shadow-md">
                        {combo.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-black text-brand-darkBlue mb-2">{combo.name}</h3>
                  <p className="text-slate-600 text-xs sm:text-sm mb-4 leading-relaxed">
                    {combo.desc}
                  </p>
                  <div className="space-y-2 text-xs font-semibold text-slate-600 mb-6 bg-white p-3 rounded-xl border border-slate-200/60">
                    {combo.features.map((feature) => (
                      <div key={feature} className="flex items-center gap-2">
                        <i className="fa-solid fa-circle-check text-brand-green"></i> {feature}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                  <div>
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase block">
                      Precio
                    </span>
                    <span className="text-2xl font-black text-brand-darkBlue">
                      ${combo.price.toFixed(2)}{' '}
                      <span className="text-xs font-normal text-slate-500">USD</span>
                    </span>
                  </div>
                  <button
                    onClick={() =>
                      addComboToCart(combo.name, combo.price, combo.image)
                    }
                    className="bg-brand-blue text-white hover:bg-blue-700 px-4 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 shadow-md shadow-brand-blue/20"
                  >
                    <i className="fa-solid fa-cart-plus"></i> Agregar
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center bg-blue-50/80 border border-blue-200/80 rounded-2xl p-4 max-w-2xl mx-auto shadow-sm">
            <p className="text-slate-700 font-extrabold text-sm sm:text-base">
              Para ver todos nuestros productos y combos{' '}
              <button
                onClick={() => openAuthModal('register')}
                className="text-brand-blue underline hover:text-blue-800 transition-colors"
              >
                regístrate
              </button>{' '}
              o{' '}
              <button
                onClick={() => openAuthModal('login')}
                className="text-brand-blue underline hover:text-blue-800 transition-colors"
              >
                inicia sesión
              </button>
              .
            </p>
          </div>
        </div>
      </section>

      {/* POR QUÉ ELEGIRNOS */}
      <section id="nosotros" className="py-20 bg-brand-darkBlue text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
              La Forma Más Segura de Cuidar a los Tuyos
            </h2>
            <p className="text-slate-400 text-base">
              En RemitPay garantizamos que tu dinero, recargas y combos lleguen rápido,
              seguro y con total transparencia.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: 'fa-bolt',
                color: 'text-brand-accent',
                bg: 'bg-brand-blue/20',
                title: 'Pago Directo Inmediato',
                desc: 'Procesa tu remesa o recarga al instante sin rodeos. Recibe tu beneficiario en CUP o saldo móvil en pocos minutos.',
              },
              {
                icon: 'fa-lock',
                color: 'text-brand-green',
                bg: 'bg-brand-green/20',
                title: 'Seguridad Garantizada',
                desc: 'Acceso seguro mediante tu número telefónico +1. Cumplimiento con todas las normativas internacionales.',
              },
              {
                icon: 'fa-receipt',
                color: 'text-amber-400',
                bg: 'bg-amber-500/20',
                title: 'Servicio Transparente',
                desc: 'Cálculos 100% transparentes en remesas, recargas Cubacel y combos. Sin cargos ocultos al finalizar.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-slate-800/60 p-8 rounded-3xl border border-slate-700 hover:border-brand-blue transition-colors"
              >
                <div
                  className={`w-12 h-12 ${item.bg} ${item.color} rounded-2xl flex items-center justify-center text-xl font-bold mb-6`}
                >
                  <i className={`fa-solid ${item.icon}`}></i>
                </div>
                <h3 className="text-xl font-extrabold mb-3">{item.title}</h3>
                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIOS */}
      <section id="testimonios" className="py-20 bg-brand-lightBg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-brand-blue font-bold text-xs uppercase tracking-wider bg-blue-100/80 px-3 py-1 rounded-full">
              Comunidad RemitPay
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-brand-darkBlue mt-3">
              Lo que dicen nuestros clientes en EE.UU.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Mayra Rodríguez',
                city: 'Miami, FL',
                initials: 'MR',
                bg: 'bg-brand-blue',
                text: 'El servicio Envía hoy Recibes hoy es súper fácil y rápido. Me registré con mi número de teléfono +1 y en minutos envié dinero.',
              },
              {
                name: 'Carlos Pérez',
                city: 'Houston, TX',
                initials: 'CP',
                bg: 'bg-emerald-600',
                text: 'Poder enviar recargas de saldo móvil a Cuba y agregar un combo de carnes en la misma web me simplificó la vida.',
              },
              {
                name: 'Yarisleidy López',
                city: 'Tampa, FL',
                initials: 'YL',
                bg: 'bg-purple-600',
                text: 'Excelente. Es muy seguro que pida iniciar sesión con el número de teléfono +1 y contraseña antes de pagar.',
              },
            ].map((testimonial) => (
              <div
                key={testimonial.name}
                className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200/80 flex flex-col justify-between"
              >
                <div>
                  <div className="flex text-amber-400 text-sm gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <i key={i} className="fa-solid fa-star"></i>
                    ))}
                  </div>
                  <p className="text-slate-600 text-sm italic mb-6">"{testimonial.text}"</p>
                </div>
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 ${testimonial.bg} text-white rounded-full font-black flex items-center justify-center`}
                  >
                    {testimonial.initials}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-brand-darkBlue">
                      {testimonial.name}
                    </h4>
                    <span className="text-xs text-slate-400">{testimonial.city}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-brand-darkBlue text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-2 md:col-span-1">
              <a href="#" className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-brand-blue rounded-xl flex items-center justify-center text-white font-extrabold text-lg">
                  R
                </div>
                <span className="text-xl font-black text-white">
                  Remit<span className="text-brand-blue">Pay</span>
                </span>
              </a>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                La forma más rápida, segura y económica de enviar remesas, recargas
                celulares y combos de alimentos a Cuba desde EE.UU.
              </p>
            </div>

            <div>
              <h5 className="text-white text-sm font-bold mb-4">Servicios</h5>
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    onClick={() => handleTabChange('remesas')}
                    className="hover:text-white transition-colors"
                  >
                    Remesas CUP y USD
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleTabChange('recargas')}
                    className="hover:text-white transition-colors"
                  >
                    Recargas Móviles Cubacel
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleTabChange('combos')}
                    className="hover:text-white transition-colors"
                  >
                    Combos de Comida
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h5 className="text-white text-sm font-bold mb-4">Soporte y Legal</h5>
              <ul className="space-y-2 text-xs">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Centro de Ayuda
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Términos y Condiciones
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Política de Privacidad
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h5 className="text-white text-sm font-bold mb-4">Contacto Directo</h5>
              <div className="space-y-3 text-xs">
                <p className="flex items-center gap-2">
                  <i className="fa-brands fa-whatsapp text-brand-green text-sm"></i> +1 (800)
                  123-4567
                </p>
                <p className="flex items-center gap-2">
                  <i className="fa-regular fa-envelope text-brand-accent text-sm"></i>{' '}
                  soporte@remitpay.com
                </p>
                <p className="text-slate-500 pt-2">Miami, FL - EE.UU.</p>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 text-center text-xs text-slate-500">
            &copy; 2026 RemitPay Inc. Todos los derechos reservados.
          </div>
        </div>
      </footer>

      {/* BOTÓN FLOTANTE WHATSAPP */}
      <a
        href="https://wa.me/18001234567"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 bg-brand-green text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-all flex items-center justify-center z-30"
      >
        <i className="fa-brands fa-whatsapp text-2xl"></i>
      </a>

      {/* ============================================ */}
      {/* MODALES */}
      {/* ============================================ */}

      {/* SECURITY NOTICE MODAL */}
      <div
        ref={securityModalRef}
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md transition-opacity duration-300 ${
          showSecurityModal ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className={`bg-white rounded-3xl max-w-md w-full p-6 text-center shadow-2xl border border-slate-100 transform transition-transform duration-300 ${
            showSecurityModal ? 'scale-100' : 'scale-95'
          }`}
        >
          <div className="w-16 h-16 bg-blue-50 text-brand-blue rounded-2xl mx-auto flex items-center justify-center text-2xl mb-4 border border-blue-100 shadow-inner">
            <i className="fa-solid fa-shield-halved"></i>
          </div>
          <h3 className="text-xl font-black text-brand-darkBlue mb-2">
            Protección de Tu Cuenta
          </h3>
          <p className="text-xs text-slate-600 font-semibold leading-relaxed mb-6">
            Para garantizar la confidencialidad de tus transacciones, proteger tus datos
            bancarios y salvaguardar cada envío, debes acceder a tu cuenta antes de
            procesar este servicio.
          </p>
          <div className="space-y-2.5">
            <button
              onClick={() => {
                closeSecurityModal();
                openAuthModal('login');
              }}
              className="w-full bg-brand-blue hover:bg-blue-700 text-white font-extrabold py-3.5 rounded-xl text-xs shadow-lg shadow-brand-blue/20 transition-all flex items-center justify-center gap-2"
            >
              <i className="fa-solid fa-right-to-bracket"></i> INICIAR SESIÓN
            </button>
            <button
              onClick={() => {
                closeSecurityModal();
                openAuthModal('register');
              }}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold py-3 rounded-xl text-xs transition-all"
            >
              CREAR NUEVA CUENTA
            </button>
          </div>
          <button
            onClick={closeSecurityModal}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-2 text-base"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
      </div>

      {/* AUTH MODAL */}
      <div
        ref={authModalRef}
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm transition-opacity duration-300 ${
          showAuthModal ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className={`bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 transform transition-transform duration-300 ${
            showAuthModal ? 'scale-100' : 'scale-95'
          }`}
        >
          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-brand-blue/10 text-brand-blue rounded-xl flex items-center justify-center font-bold">
                <i className="fa-solid fa-user-lock"></i>
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  {authView === 'register' ? 'Crear Cuenta' : 'Iniciar Sesión'}
                </h3>
                <p className="text-xs text-slate-500">
                  Exclusivo con número +1 (EE.UU. / Canadá)
                </p>
              </div>
            </div>
            <button
              onClick={closeAuthModal}
              className="text-slate-400 hover:text-slate-600 p-2 text-lg"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>

          {/* FORM REGISTRO */}
          <form onSubmit={handleRegister} className={`py-5 space-y-4 ${authView === 'register' ? '' : 'hidden'}`}>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nombre Completo
              </label>
              <input
                type="text"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Ej. Juan Pérez"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-bold focus:outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Número de Teléfono (+1)
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 font-bold text-xs text-slate-500">
                  🇺🇸 +1
                </span>
                <input
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="(305) 000-0000"
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-16 pr-3 text-xs text-slate-800 font-bold focus:outline-none focus:border-brand-blue"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Contraseña
              </label>
              <input
                type="password"
                value={regPass}
                onChange={(e) => setRegPass(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-bold focus:outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Repetir Contraseña
              </label>
              <input
                type="password"
                value={regPassConfirm}
                onChange={(e) => setRegPassConfirm(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-bold focus:outline-none focus:border-brand-blue"
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                checked={regTerms}
                onChange={(e) => setRegTerms(e.target.checked)}
                required
                className="w-4 h-4 text-brand-blue border-slate-300 rounded focus:ring-brand-blue accent-brand-blue cursor-pointer"
              />
              <label className="text-xs text-slate-600 font-semibold cursor-pointer">
                Acepto los{' '}
                <a href="#" className="text-brand-blue font-bold hover:underline">
                  Términos y Condiciones
                </a>
              </label>
            </div>
            <button
              type="submit"
              className="w-full bg-brand-blue hover:bg-blue-700 text-white font-extrabold py-3.5 rounded-xl text-xs shadow-lg shadow-brand-blue/20 transition-all"
            >
              REGISTRARME AHORA
            </button>
            <p className="text-center text-xs text-slate-500 pt-2">
              ¿Ya tienes cuenta?{' '}
              <button
                type="button"
                onClick={() => setAuthView('login')}
                className="text-brand-blue font-extrabold hover:underline"
              >
                Inicia Sesión
              </button>
            </p>
          </form>

          {/* FORM LOGIN */}
          <form onSubmit={handleLogin} className={`py-5 space-y-4 ${authView === 'login' ? '' : 'hidden'}`}>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Número de Teléfono (+1)
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 font-bold text-xs text-slate-500">
                  🇺🇸 +1
                </span>
                <input
                  type="tel"
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  placeholder="(305) 000-0000"
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-16 pr-3 text-xs text-slate-800 font-bold focus:outline-none focus:border-brand-blue"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Contraseña
              </label>
              <input
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-bold focus:outline-none focus:border-brand-blue"
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                className="w-4 h-4 text-brand-blue border-slate-300 rounded focus:ring-brand-blue accent-brand-blue cursor-pointer"
              />
              <label className="text-xs text-slate-600 font-semibold cursor-pointer">
                Mantener mi sesión activa
              </label>
            </div>
            <button
              type="submit"
              className="w-full bg-brand-blue hover:bg-blue-700 text-white font-extrabold py-3.5 rounded-xl text-xs shadow-lg shadow-brand-blue/20 transition-all"
            >
              INICIAR SESIÓN
            </button>
            <p className="text-center text-xs text-slate-500 pt-2">
              ¿No tienes cuenta?{' '}
              <button
                type="button"
                onClick={() => setAuthView('register')}
                className="text-brand-blue font-extrabold hover:underline"
              >
                Regístrate aquí
              </button>
            </p>
          </form>
        </div>
      </div>

      {/* REMITTANCE MODAL */}
      <div
        ref={remittanceModalRef}
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm transition-opacity duration-300 ${
          showRemittanceModal ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className={`bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 transform transition-transform duration-300 ${
            showRemittanceModal ? 'scale-100' : 'scale-95'
          }`}
        >
          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-emerald-100 text-brand-green rounded-xl flex items-center justify-center font-bold">
                <i className="fa-solid fa-bolt"></i>
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  {isRemesas ? 'Pago Directo de Remesa' : 'Recarga de Saldo móvil (Cubacel)'}
                </h3>
                <p className="text-xs text-slate-500">Transacción Segura 256-bit</p>
              </div>
            </div>
            <button
              onClick={closeRemittanceModal}
              className="text-slate-400 hover:text-slate-600 p-2 text-lg"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>

          <div className="py-5 space-y-4">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Servicio / Método:</span>
                <span className="font-extrabold text-slate-900">
                  {isRemesas ? RATES[currentMethod].name : 'Saldo Móvil Cubacel'}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Monto Ingresado:</span>
                <span className="font-extrabold text-slate-900">
                  ${amount.toFixed(2)} USD
                </span>
              </div>
              <div className="flex justify-between text-amber-600">
                <span>{isRemesas ? 'Comisión de Remesa (4%):' : 'Comisión de Recarga (3%):'}</span>
                <span className="font-bold">
                  {isRemesas ? '-' : '+'}${feeUSD.toFixed(2)} USD
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{isRemesas ? 'Neto a Procesar:' : 'Total a Pagar:'}</span>
                <span className="font-bold text-emerald-600">
                  ${netUSD.toFixed(2)} USD
                </span>
              </div>
              <div className="flex justify-between text-slate-900 font-extrabold text-sm pt-2 border-t border-slate-200">
                <span>Recibe Destinatario:</span>
                <span className="text-brand-blue">
                  {receiveAmount.toLocaleString('es-ES', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{' '}
                  {receiveCurrency}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isRemesas
                    ? 'Nombre Completo del Beneficiario en Cuba'
                    : 'Nombre del Titular del Celular'}
                </label>
                <input
                  type="text"
                  placeholder={isRemesas ? 'Ej: María Rodríguez Pérez' : 'Ej: Juan Pérez'}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none focus:border-brand-blue"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isRemesas
                    ? 'Tarjeta / Teléfono / Dirección de Entrega'
                    : 'Número de Celular en Cuba (+53)'}
                </label>
                <input
                  type="text"
                  placeholder={isRemesas ? 'Número de tarjeta bancaria o dirección' : 'Ej: 51234567'}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-semibold focus:outline-none focus:border-brand-blue"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={closeRemittanceModal}
              className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl text-xs transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={confirmRemittancePayment}
              className="w-2/3 bg-brand-green hover:bg-emerald-600 text-white font-extrabold py-3 rounded-xl text-xs shadow-lg shadow-brand-green/20 transition-all flex items-center justify-center gap-1.5"
            >
              <i className="fa-solid fa-lock text-xs"></i> PROCESAR PAGO
            </button>
          </div>
        </div>
      </div>

      {/* CART DRAWER */}
      <div
        ref={cartDrawerRef}
        className={`fixed inset-0 z-50 overflow-hidden transition-opacity duration-300 ${
          showCartDrawer ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          onClick={() => toggleCartDrawer(false)}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300"
        ></div>

        <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
          <div
            className={`w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between transform transition-transform duration-300 ease-in-out ${
              showCartDrawer ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            <div className="p-6 bg-brand-darkBlue text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <i className="fa-solid fa-cart-shopping text-brand-accent text-xl"></i>
                <h2 className="text-lg font-black">Tu Carrito de Pedido</h2>
              </div>
              <button
                onClick={() => toggleCartDrawer(false)}
                className="text-slate-400 hover:text-white p-2 rounded-lg text-lg transition-colors"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-4" id="cart-items-container">
              {cart.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <i className="fa-solid fa-basket-shopping text-5xl mb-3 text-slate-300"></i>
                  <p className="font-bold text-slate-600">Tu carrito está vacío</p>
                  <p className="text-xs mt-1">Añade combos de alimentos para comenzar.</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between bg-slate-50 p-3.5 rounded-2xl border border-slate-200"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 object-cover rounded-xl bg-white border border-slate-200"
                      />
                      <div>
                        <h4 className="font-extrabold text-sm text-brand-darkBlue">
                          {item.name}
                        </h4>
                        <p className="text-[11px] text-slate-500">{item.details}</p>
                        <span className="text-xs font-black text-brand-blue">
                          ${item.priceUSD.toFixed(2)} USD
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-slate-400 hover:text-red-500 p-2 text-sm transition-colors"
                    >
                      <i className="fa-solid fa-trash-can"></i>
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-200 space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-500 font-semibold">
                  <span>Subtotal USD:</span>
                  <span>${totalCartUSD.toFixed(2)} USD</span>
                </div>
                <div className="flex justify-between text-slate-500 font-semibold">
                  <span>Envío Domicilio:</span>
                  <span className="text-brand-green font-bold">INCLUIDO</span>
                </div>
                <div className="flex justify-between text-slate-800 text-lg font-black pt-2 border-t border-slate-200">
                  <span>Total a Pagar (USD):</span>
                  <span className="text-brand-blue">${totalCartUSD.toFixed(2)} USD</span>
                </div>
              </div>

              <button
                onClick={processCheckout}
                disabled={cart.length === 0}
                className={`w-full bg-brand-green hover:bg-emerald-600 text-white font-extrabold py-4 rounded-2xl shadow-lg shadow-brand-green/20 text-center text-base flex items-center justify-center gap-2 transition-all ${
                  cart.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                PROCEDER AL PAGO <i className="fa-solid fa-lock text-sm"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;