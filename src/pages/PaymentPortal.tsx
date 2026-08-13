// src/pages/PaymentPortal.tsx
import React, { useState, useEffect, type JSX } from 'react';
import '../styles/PaymentPortal.css';

// ======================== SVG ICONS (como strings JSX) ========================
const svgIcons = {
    card: (
        <svg className="w-4 h-4 text-brand-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
    ),
    paypal: (
        <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
            <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944 3.72a.76.76 0 0 1 .751-.644h6.786c2.723 0 4.887.676 5.86 2.016.892 1.229 1.01 2.924.35 5.044-.816 2.62-2.612 4.316-5.337 5.042-1.077.288-2.316.357-3.682.357H7.728a.76.76 0 0 0-.752.644l-.9 5.158z" />
        </svg>
    ),
    usdt: (
        <svg className="w-4 h-4 text-emerald-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm.85 7.62v1.54h3.69v1.69h-3.69v1.94c2.25.11 3.96.53 3.96 1.05 0 .58-2.12 1.06-4.81 1.06s-4.81-.48-4.81-1.06c0-.52 1.71-.94 3.96-1.05V10.85H7.46V9.16h3.69V7.62H6.38V5.88h11.24v1.74h-4.77z" />
        </svg>
    ),
    btc: (
        <svg className="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M23.638 14.904c-1.602 6.43-8.113 10.34-14.542 8.736C2.67 22.05-1.244 15.525.358 9.105 1.956 2.674 8.471-1.24 14.897.362c6.43 1.605 10.342 8.128 8.741 14.542zM15.79 10.12c.224-1.493-.915-2.296-2.473-2.833l.506-2.028-1.233-.308-.493 1.977c-.324-.081-.657-.158-.988-.235l.497-1.993-1.234-.308-.506 2.026c-.268-.061-.532-.122-.792-.186l-1.703-.425-.329 1.32s.917.21.898.223c.501.125.592.457.577.72l-.578 2.318c.035.008.08.022.129.043l-.132-.033-.81 3.248c-.061.152-.217.38-.567.293.018.026-.898-.224-.898-.224l-.615 1.417 1.607.401c.299.075.592.155.882.23l-.512 2.057 1.233.307.506-2.029c.337.091.663.174.981.253l-.503 2.018 1.234.308.512-2.051c2.106.399 3.69.238 4.356-1.667.537-1.533-.027-2.418-1.134-2.993.807-.186 1.414-.716 1.576-1.813zm-2.822 3.957c-.382 1.536-2.968.706-3.808.497l.679-2.723c.84.21 3.522.626 3.129 2.226zm.383-3.978c-.349 1.4-2.502.689-3.201.515l.616-2.467c.699.174 2.937.5 2.585 1.952z" />
        </svg>
    ),
    bnb: (
        <svg className="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0L5.333 6.667l2.667 2.666L12 5.333l4 4 2.667-2.666L12 0zm0 13.333l-2.667-2.666L4 16l8 8 8-8-5.333-5.333L12 13.333zM2.667 9.333L0 12l2.667 2.667 2.666-2.667L2.667 9.333zm18.666 0l-2.666 2.667 2.666 2.667L24 12l-2.667-2.667zM12 8l-2.667 2.667L12 13.333l2.667-2.666L12 8z" />
        </svg>
    ),
    trx: (
        <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0L0 7.5l12 16.5 12-16.5L12 0zm0 3.8l8.2 5.1-8.2 11.3V3.8z" />
        </svg>
    ),
};

// ======================== DATOS ESTÁTICOS ========================
const cryptoData: Record<string, { name: string; icon: JSX.Element; address: string; qr: string; network: string }> = {
    usdt_trc20: {
        name: 'USDT (Tron TRC20)',
        icon: svgIcons.usdt,
        address: 'TY9aX2K8mS2vL1pQ4rT7wN9uZ3xY5vB8nM',
        qr: 'https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=TY9aX2K8mS2vL1pQ4rT7wN9uZ3xY5vB8nM',
        network: 'TRON Network (TRC20)',
    },
    usdt_bep20: {
        name: 'USDT (BNB Smart Chain)',
        icon: svgIcons.usdt,
        address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
        qr: 'https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
        network: 'BNB Smart Chain (BEP20)',
    },
    bnb: {
        name: 'BNB (Binance Coin)',
        icon: svgIcons.bnb,
        address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
        qr: 'https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
        network: 'BEP20 Chain',
    },
    btc: {
        name: 'Bitcoin (BTC)',
        icon: svgIcons.btc,
        address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
        qr: 'https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
        network: 'Bitcoin Mainnet',
    },
    trx: {
        name: 'TRX (TRON)',
        icon: svgIcons.trx,
        address: 'TY9aX2K8mS2vL1pQ4rT7wN9uZ3xY5vB8nM',
        qr: 'https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=TY9aX2K8mS2vL1pQ4rT7wN9uZ3xY5vB8nM',
        network: 'TRON Mainnet',
    },
};

const manualDestinations: Record<string, JSX.Element> = {
    card: (
        <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 shadow-sm space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-2 pb-1.5 border-b border-slate-100">
                <div>
                    <span className="text-[9px] font-extrabold text-slate-400 block uppercase tracking-wider">Titular</span>
                    <span className="font-extrabold text-slate-800 truncate block">RemitPay</span>
                </div>
                <div>
                    <span className="text-[9px] font-extrabold text-slate-400 block uppercase tracking-wider">Banco</span>
                    <span className="font-extrabold text-slate-800 truncate block">Banco Ejemplo</span>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-2 pb-1.5 border-b border-slate-100">
                <div>
                    <span className="text-[9px] font-extrabold text-slate-400 block uppercase tracking-wider">Red / Tipo</span>
                    <span className="inline-flex items-center gap-1 font-extrabold text-brand-blue bg-blue-50 px-1.5 py-0.5 rounded text-[10px]">
                        <i className="fa-solid fa-credit-card text-[9px]"></i> Visa Débito
                    </span>
                </div>
                <div>
                    <span className="text-[9px] font-extrabold text-slate-400 block uppercase tracking-wider">Concepto</span>
                    <span className="font-bold text-slate-600 truncate block">Envío a familiares</span>
                </div>
            </div>
            <div className="flex items-center justify-between pt-0.5">
                <div>
                    <span className="text-[9px] font-extrabold text-slate-400 block uppercase tracking-wider">Número de Tarjeta</span>
                    <span className="font-mono font-black text-brand-blue text-sm tracking-tight">4152 3134 5678 9010</span>
                </div>
                <button
                    onClick={() => copyText('4152313456789010')}
                    className="text-[10px] bg-brand-blue hover:bg-blue-700 text-white font-extrabold px-2.5 py-1.5 rounded-lg transition-all shadow-sm flex items-center gap-1"
                >
                    <i className="fa-regular fa-copy"></i> Copiar
                </button>
            </div>
        </div>
    ),
    paypal: (
        <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 shadow-sm space-y-2 text-xs">
            <div className="flex justify-between items-center pb-1.5 border-b border-slate-100">
                <div>
                    <span className="text-[9px] font-extrabold text-slate-400 block uppercase tracking-wider">Modalidad</span>
                    <span className="font-extrabold text-slate-800">Amigos y Familiares</span>
                </div>
                {svgIcons.paypal}
            </div>
            <div className="flex justify-between items-center pt-0.5">
                <div>
                    <span className="text-[9px] font-extrabold text-slate-400 block uppercase tracking-wider">Correo PayPal</span>
                    <span className="font-bold text-brand-blue font-mono text-xs">pagos@remitpay-cuba.com</span>
                </div>
                <button
                    onClick={() => copyText('pagos@remitpay-cuba.com')}
                    className="text-[10px] bg-slate-900 hover:bg-slate-800 text-white font-bold px-2.5 py-1.5 rounded-lg transition-all flex items-center gap-1"
                >
                    <i className="fa-regular fa-copy"></i> Copiar
                </button>
            </div>
        </div>
    ),
};

// Función auxiliar para copiar al portapapeles
const copyText = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
        alert('¡Copiado al portapapeles!');
    }).catch(() => {
        // Fallback
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        alert('¡Copiado al portapapeles!');
    });
};

// ======================== COMPONENTE PRINCIPAL ========================
const PaymentPortal: React.FC = () => {
    // Estados
    const [step, setStep] = useState<'methods' | 'report' | 'success'>('methods');
    const [mainPaymentType, setMainPaymentType] = useState<'card' | 'paypal' | 'crypto'>('card');
    const [cryptoSubSelect, setCryptoSubSelect] = useState<string>('usdt_trc20');
    const [senderName, setSenderName] = useState<string>('');
    const [transferTime, setTransferTime] = useState<string>('');
    const [orderId, setOrderId] = useState<string>('');
    const [successMessage, setSuccessMessage] = useState<string>('');

    // Inicializar fecha/hora actual
    useEffect(() => {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        setTransferTime(now.toISOString().slice(0, 16));
    }, []);

    // Generar ID de orden aleatorio
    const generateOrderId = (prefix: string) => {
        return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
    };

    // Manejadores
    const handleMainTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setMainPaymentType(e.target.value as 'card' | 'paypal' | 'crypto');
    };

    const handleCryptoSubChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setCryptoSubSelect(e.target.value);
    };

    const handlePrimaryAction = () => {
        if (mainPaymentType === 'crypto') {
            setOrderId(generateOrderId('#CRYPTO-2026-'));
            setSuccessMessage('Tu depósito cripto fue detectado en la red y está en proceso de entrega.');
            setStep('success');
        } else {
            setStep('report');
        }
    };

    const backToMethods = () => {
        setStep('methods');
    };

    const submitManualOrder = () => {
        if (!senderName.trim() || !transferTime) {
            alert('Por favor completa todos los campos requeridos.');
            return;
        }
        setOrderId(generateOrderId('#REM-2026-'));
        setSuccessMessage('Hemos recibido la solicitud. Conciliaremos el depósito con tu banco en unos minutos.');
        setStep('success');
    };

    // Renderizado condicional de detalles de crypto
    const renderCryptoDetails = () => {
        const data = cryptoData[cryptoSubSelect];
        return (
            <div className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-slate-200/80 shadow-sm">
                <img src={data.qr} alt="QR" className="w-16 h-16 rounded-lg border border-slate-100 flex-shrink-0" />
                <div className="space-y-1 min-w-0 flex-1">
                    <div>
                        <span className="text-[9px] font-extrabold text-slate-400 block uppercase tracking-wider">Red</span>
                        <span className="font-black text-slate-800 text-xs block leading-none">{data.network}</span>
                    </div>
                    <div>
                        <span className="text-[9px] font-extrabold text-slate-400 block uppercase tracking-wider">Dirección</span>
                        <span className="font-mono text-[11px] font-bold text-brand-blue truncate block leading-tight">{data.address}</span>
                    </div>
                    <button
                        onClick={() => copyText(data.address)}
                        className="text-[10px] bg-slate-900 hover:bg-slate-800 text-white font-bold px-2 py-0.5 rounded transition-all inline-flex items-center gap-1 mt-0.5"
                    >
                        <i className="fa-regular fa-copy"></i> Copiar Billetera
                    </button>
                </div>
            </div>
        );
    };

    // Determinar qué mostrar en dest-details
    const renderDestDetails = () => {
        if (mainPaymentType === 'crypto') {
            return renderCryptoDetails();
        } else {
            return manualDestinations[mainPaymentType];
        }
    };

    // Botón principal y notificaciones según tipo
    const getMainButton = () => {
        if (mainPaymentType === 'crypto') {
            return (
                <button
                    onClick={handlePrimaryAction}
                    className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-extrabold py-3 rounded-xl transition-all shadow-lg shadow-emerald-500/20 text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                    <i className="fa-solid fa-bolt"></i> <span>VERIFICAR Y COMPLETAR REMESA</span>
                </button>
            );
        } else {
            return (
                <button
                    onClick={handlePrimaryAction}
                    className="w-full bg-gradient-to-r from-brand-blue to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white font-extrabold py-3 rounded-xl transition-all shadow-lg shadow-blue-500/20 text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                    <span>YA REALICÉ EL PAGO, VALIDAR</span>
                    <i className="fa-solid fa-arrow-right text-[10px]"></i>
                </button>
            );
        }
    };

    const getInfoNotice = () => {
        if (mainPaymentType === 'crypto') {
            return (
                <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl text-emerald-900 text-[11px] font-medium leading-tight">
                    <i className="fa-solid fa-robot text-emerald-600 text-xs flex-shrink-0"></i>
                    <p>Detección automática en Blockchain <strong>sin confirmación manual</strong>.</p>
                </div>
            );
        } else {
            return (
                <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 p-2.5 rounded-xl text-blue-900 text-[11px] font-medium leading-tight">
                    <i className="fa-solid fa-info-circle text-blue-600 text-xs flex-shrink-0"></i>
                    <p>Al hacer la transferencia, presiona abajo para <strong>validar tu transacción</strong>.</p>
                </div>
            );
        }
    };

    // ============================================================
    // RENDER
    // ============================================================
    return (
        <div className="bg-slate-950 font-sans min-h-screen text-slate-800 antialiased flex items-center justify-center p-3 sm:p-4 relative overflow-x-hidden">
            {/* Ambient Glowing Background */}
            <div className="absolute -top-32 -left-32 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"></div>

            <main className="w-full max-w-md mx-auto relative z-10">
                {/* Header */}
                <div className="text-center mb-3">
                    <div className="inline-flex items-center justify-center gap-1.5 bg-slate-900/90 border border-slate-800 px-3 py-1 rounded-full mb-1.5 shadow-xl backdrop-blur-md">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        <span className="text-[10px] font-extrabold tracking-wider text-slate-300 uppercase flex items-center gap-1.5">
                            <i className="fa-solid fa-shield-halved text-emerald-400"></i> Pasarela de Pago Encriptada
                        </span>
                    </div>
                    <h1 className="text-2xl font-black text-white tracking-tight flex items-center justify-center">
                        <span className="text-brand-blue">Remit</span><span>Pay</span>
                    </h1>
                </div>

                {/* Main Card */}
                <div className="glass-card rounded-2xl p-4 sm:p-5 shadow-2xl shadow-black/60 border border-slate-200/80 relative glow-effect">

                    {/* PASO 1: Métodos */}
                    {step === 'methods' && (
                        <div className="space-y-3">
                            {/* Payment Summary */}
                            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-brand-darkBlue text-white p-3 rounded-xl flex items-center justify-between shadow-md relative overflow-hidden">
                                <div>
                                    <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block">Monto a Transferir</span>
                                    <div className="text-2xl sm:text-3xl font-black text-amber-400 leading-none mt-0.5 shadow-sm">
                                        $100.00 <span className="text-xs font-bold text-white">USD</span>
                                    </div>
                                </div>
                                <div className="text-slate-500 text-xl opacity-40">
                                    <i className="fa-solid fa-money-bill-transfer"></i>
                                </div>
                            </div>

                            {/* Selector de Método General */}
                            <div>
                                <label className="block text-[11px] font-extrabold text-slate-600 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                                    <i className="fa-solid fa-wallet text-brand-blue"></i> Método de Pago
                                </label>
                                <div className="relative">
                                    <select
                                        value={mainPaymentType}
                                        onChange={handleMainTypeChange}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-extrabold text-slate-800 focus:outline-none focus:border-brand-blue focus:bg-white transition-all appearance-none cursor-pointer"
                                    >
                                        <option value="card">Tarjeta de Débito / Crédito Corporativa</option>
                                        <option value="paypal">Cuenta PayPal Oficial</option>
                                        <option value="crypto">Criptomonedas (Depósito Automático - Sin esperas)</option>
                                    </select>
                                    <i className="fa-solid fa-chevron-down absolute right-3 top-3 text-slate-400 pointer-events-none text-[10px]"></i>
                                </div>
                            </div>

                            {/* Selector Crypto (condicional) */}
                            {mainPaymentType === 'crypto' && (
                                <div className="space-y-1">
                                    <label className="block text-[11px] font-extrabold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                                        <i className="fa-solid fa-coins text-amber-500"></i> Criptomoneda / Red
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={cryptoSubSelect}
                                            onChange={handleCryptoSubChange}
                                            className="w-full bg-amber-50/50 border border-amber-200 rounded-xl px-3 py-2.5 text-xs font-extrabold text-slate-800 focus:outline-none focus:border-amber-500 focus:bg-white transition-all appearance-none cursor-pointer"
                                        >
                                            <option value="usdt_trc20">USDT - TRC20 (Red TRON)</option>
                                            <option value="usdt_bep20">USDT - BEP20 (BNB Smart Chain)</option>
                                            <option value="bnb">BNB - BNB Chain (BEP20)</option>
                                            <option value="btc">BTC - Bitcoin Network</option>
                                            <option value="trx">TRX - TRON Network</option>
                                        </select>
                                        <i className="fa-solid fa-chevron-down absolute right-3 top-3 text-amber-500 pointer-events-none text-[10px]"></i>
                                    </div>
                                </div>
                            )}

                            {/* Box con Datos de Destino */}
                            <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/80 relative space-y-2">
                                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                                    <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                                        <i className="fa-solid fa-qrcode text-brand-blue"></i> Datos para Transferir
                                    </span>
                                    {mainPaymentType === 'crypto' && (
                                        <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                                            <i className="fa-solid fa-circle-check"></i> Automático
                                        </span>
                                    )}
                                </div>

                                <div id="dest-details" className="space-y-2">
                                    {renderDestDetails()}
                                </div>
                            </div>

                            {/* Notice Informativo */}
                            {getInfoNotice()}

                            {/* Botón Principal */}
                            {getMainButton()}
                        </div>
                    )}

                    {/* PASO 2: Reporte / Validación */}
                    {step === 'report' && (
                        <div className="space-y-3">
                            <div className="border-b border-slate-200 pb-2">
                                <h2 className="text-base font-black text-brand-darkBlue flex items-center gap-1.5">
                                    <i className="fa-solid fa-file-circle-check text-brand-blue"></i> Confirmación del Envío
                                </h2>
                                <p className="text-[11px] font-medium text-slate-500">Confirma los datos del emisor para conciliar la transferencia en tu banco.</p>
                            </div>

                            <div className="space-y-2.5">
                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-1">
                                        Nombre del Titular que Transfiere *
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={senderName}
                                            onChange={(e) => setSenderName(e.target.value)}
                                            placeholder="Nombre completo según tu cuenta bancaria"
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-brand-blue focus:bg-white transition-all pl-9"
                                        />
                                        <i className="fa-solid fa-user absolute left-3 top-2.5 text-slate-400 text-xs"></i>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-extrabold text-slate-600 uppercase tracking-wider mb-1">
                                        Fecha y Hora Aproximada de la Transferencia *
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="datetime-local"
                                            value={transferTime}
                                            onChange={(e) => setTransferTime(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-brand-blue focus:bg-white transition-all pl-9"
                                        />
                                        <i className="fa-solid fa-calendar-check absolute left-3 top-2.5 text-slate-400 text-xs"></i>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-1 space-y-2">
                                <button
                                    onClick={submitManualOrder}
                                    className="w-full bg-gradient-to-r from-brand-blue to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white font-extrabold py-3 rounded-xl transition-all shadow-lg shadow-blue-500/20 text-xs flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <i className="fa-solid fa-check text-xs"></i>
                                    <span>CONFIRMAR Y COMPLETAR</span>
                                </button>

                                <button
                                    onClick={backToMethods}
                                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold py-2 rounded-xl transition-all text-[11px] flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                    <i className="fa-solid fa-arrow-left"></i>
                                    <span>Volver a los datos de pago</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* PASO 3: Éxito */}
                    {step === 'success' && (
                        <div className="text-center space-y-3">
                            <div className="w-12 h-12 bg-emerald-100 border-2 border-emerald-500 text-emerald-600 rounded-full flex items-center justify-center text-lg mx-auto shadow-md shadow-emerald-500/20 animate-bounce">
                                <i className="fa-solid fa-check font-black"></i>
                            </div>

                            <div>
                                <h2 className="text-xl font-black text-brand-darkBlue">¡Remesa Registrada!</h2>
                                <p className="text-[11px] font-semibold text-slate-500 leading-tight max-w-xs mx-auto">
                                    {successMessage}
                                </p>
                            </div>

                            {/* Voucher */}
                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-left text-[11px] space-y-1.5 relative">
                                <div className="flex justify-between items-center pb-1.5 border-b border-slate-200">
                                    <span className="font-extrabold text-slate-500">ID Orden:</span>
                                    <strong className="font-mono font-black text-brand-blue text-xs">{orderId}</strong>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="font-extrabold text-slate-500">Monto:</span>
                                    <strong className="font-black text-slate-800">$100.00 USD</strong>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="font-extrabold text-slate-500">Método:</span>
                                    <strong className="font-bold text-slate-700 flex items-center gap-1">
                                        {mainPaymentType === 'crypto' ? (
                                            <>
                                                {cryptoData[cryptoSubSelect].icon}
                                                <span>{cryptoData[cryptoSubSelect].name}</span>
                                            </>
                                        ) : (
                                            <>
                                                {mainPaymentType === 'card' ? svgIcons.card : svgIcons.paypal}
                                                <span>{mainPaymentType === 'card' ? 'Tarjeta Corporativa' : 'PayPal'}</span>
                                            </>
                                        )}
                                    </strong>
                                </div>
                                <div className="flex justify-between items-center pt-0.5">
                                    <span className="font-extrabold text-slate-500">Estado:</span>
                                    <span className="inline-flex items-center gap-1 font-extrabold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300 text-[10px]">
                                        <i className="fa-solid fa-spinner animate-spin text-[9px]"></i> Procesando
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={() => window.location.reload()}
                                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-3 rounded-xl transition-all text-xs flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <i className="fa-solid fa-rotate-right"></i>
                                <span>REALIZAR OTRA REMESA</span>
                            </button>
                        </div>
                    )}

                </div>

                {/* Footer */}
                <div className="mt-3 text-center text-[10px] text-slate-400 font-medium flex items-center justify-center gap-3">
                    <span className="flex items-center gap-1"><i className="fa-solid fa-headset text-slate-500"></i> Soporte 24/7</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><i className="fa-solid fa-lock text-slate-500"></i> SSL Encriptado</span>
                </div>
            </main>
        </div>
    );
};

export default PaymentPortal;