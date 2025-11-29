
import React, { useState, useEffect } from 'react';
import { useApp } from '../services/appContext';
import { UserRole } from '../types';
import Input from './Input';
import Button from './Button';
import { Lock, User, UserPlus, LogIn, MapPin, Phone, ArrowLeft, Send, CheckCircle, KeyRound, ShoppingCart, Tag, PlayCircle, QrCode, Copy, Loader2, ShieldCheck } from 'lucide-react';
import { SCORING_RULES } from '../services/mockData';

interface AuthProps {
  onPublicSignup: () => void;
  selectedPlan?: { name: string; price: number; id: string } | null;
  onClearPlan: () => void;
}

const Auth: React.FC<AuthProps> = ({ onPublicSignup, selectedPlan, onClearPlan }) => {
  const { login, registerUser, registerRenewal } = useApp();
  
  // State for toggling between Login, Register and Forgot Password
  const [isRegistering, setIsRegistering] = useState(!!selectedPlan);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  
  // Checkout & Payment State
  const [paymentStep, setPaymentStep] = useState<'FORM' | 'CHECKOUT' | 'VERIFYING'>('FORM');

  // Login State
  const [role, setRole] = useState<UserRole>(UserRole.CLIENT);
  const [loginEmail, setLoginEmail] = useState('joao@email.com');
  const [error, setError] = useState('');

  // Forgot Password State
  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState<'idle' | 'sending' | 'success'>('idle');

  // Registration State
  const [regData, setRegData] = useState({
      name: '',
      email: '',
      whatsapp: '',
      city: '',
      referralCode: ''
  });

  // Calculate Final Price with Discount Logic
  const [finalPrice, setFinalPrice] = useState(selectedPlan ? selectedPlan.price : 0);
  const [discountApplied, setDiscountApplied] = useState(false);

  useEffect(() => {
    if (selectedPlan) {
      if (selectedPlan.id === '1_MONTH' && regData.referralCode.length >= 3) {
        setFinalPrice(selectedPlan.price - 5);
        setDiscountApplied(true);
      } else {
        setFinalPrice(selectedPlan.price);
        setDiscountApplied(false);
      }
    }
  }, [regData.referralCode, selectedPlan]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const success = login(loginEmail, role);
    if (!success) {
      setError('Credenciais inválidas. Tente joao@email.com (Cliente) ou admin@manus.ai (Admin).');
    }
  };

  const initiateCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    // Validate fields before showing checkout
    if (!regData.name || !regData.email || !regData.whatsapp) {
        setError('Por favor, preencha todos os campos obrigatórios.');
        return;
    }
    
    if (selectedPlan) {
        setPaymentStep('CHECKOUT');
        setError('');
    } else {
        // Regular signup without plan (shouldn't happen in this flow usually, but handled)
        completeRegistration();
    }
  };

  const confirmPayment = () => {
      setPaymentStep('VERIFYING');
      
      // Simulate Payment Gateway Verification (2.5 seconds)
      setTimeout(() => {
          completeRegistration();
      }, 2500);
  };

  const completeRegistration = () => {
      const result = registerUser({
          name: regData.name,
          email: regData.email,
          whatsapp: regData.whatsapp,
          city: regData.city,
          referralCodeUsed: regData.referralCode
      });

      if (!result.success) {
          setError(result.message);
          setPaymentStep('FORM'); // Go back on error
      } else {
          // Success! User is created and auto-logged in.
          // Now, if they bought a plan, give them the initial points
          if (selectedPlan && result.user) {
              let pointsToAdd = 0;
              switch(selectedPlan.id) {
                  case '1_MONTH': pointsToAdd = SCORING_RULES.PLAN_1_MONTH; break;
                  case '3_MONTHS': pointsToAdd = SCORING_RULES.PLAN_3_MONTHS; break;
                  case '6_MONTHS': pointsToAdd = SCORING_RULES.PLAN_6_MONTHS; break;
                  case '12_MONTHS': pointsToAdd = SCORING_RULES.PLAN_12_MONTHS; break;
              }
              if (pointsToAdd > 0) {
                  registerRenewal(result.user.id, pointsToAdd);
              }
          }
      }
  };

  const handleResetPassword = (e: React.FormEvent) => {
      e.preventDefault();
      setResetStatus('sending');
      setTimeout(() => {
          setResetStatus('success');
      }, 1500);
  };

  const toggleRole = () => {
    const newRole = role === UserRole.CLIENT ? UserRole.ADMIN : UserRole.CLIENT;
    setRole(newRole);
    setLoginEmail(newRole === UserRole.CLIENT ? 'joao@email.com' : 'admin@manus.ai');
    setError('');
  };

  const resetView = () => {
      setIsRegistering(false);
      setIsForgotPassword(false);
      setPaymentStep('FORM');
      setResetStatus('idle');
      setError('');
      onClearPlan();
  };

  // RENDER: CHECKOUT VIEW
  if (selectedPlan && paymentStep === 'CHECKOUT') {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-6 animate-in slide-in-from-right fade-in">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
                    <div className="bg-red-600 p-6 text-center text-white">
                        <h2 className="text-xl font-bold">Checkout Seguro</h2>
                        <p className="text-red-100 text-sm mt-1">Finalize seu pagamento via Pix</p>
                    </div>
                    
                    <div className="p-6 space-y-6">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                            <div>
                                <p className="text-sm text-gray-500">Plano Selecionado</p>
                                <p className="font-bold text-gray-900">{selectedPlan.name}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-500">Valor Total</p>
                                <p className="text-2xl font-bold text-red-600">R$ {finalPrice.toFixed(2)}</p>
                            </div>
                        </div>

                        <div className="flex flex-col items-center justify-center space-y-4 py-4 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                            <QrCode className="w-32 h-32 text-gray-800" />
                            <p className="text-xs text-gray-500 text-center px-4">
                                Abra o app do seu banco e escaneie o QR Code acima.
                            </p>
                        </div>

                        <div className="space-y-2">
                             <label className="text-xs font-bold text-gray-500 uppercase">Pix Copia e Cola</label>
                             <div className="flex gap-2">
                                 <input 
                                    readOnly 
                                    value="00020126580014br.gov.bcb.pix0136123e4567-e89b-12d3-a456-42661417400052040000530398654041.005802BR5913CineStreamPro6008SaoPaulo62070503***6304C2F0"
                                    className="flex-1 bg-gray-100 text-gray-600 text-xs p-3 rounded border border-gray-200 outline-none"
                                 />
                                 <button 
                                    onClick={() => navigator.clipboard.writeText("00020126580014br.gov.bcb.pix0136123e4567-e89b-12d3-a456-42661417400052040000530398654041.005802BR5913CineStreamPro6008SaoPaulo62070503***6304C2F0")}
                                    className="p-3 bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors"
                                 >
                                     <Copy className="w-4 h-4" />
                                 </button>
                             </div>
                        </div>

                        <Button fullWidth onClick={confirmPayment} className="shadow-lg shadow-red-200 py-3 text-lg">
                            <ShieldCheck className="w-5 h-5 mr-2" /> Já realizei o pagamento
                        </Button>
                        
                        <button 
                            onClick={() => setPaymentStep('FORM')}
                            className="w-full text-center text-sm text-gray-400 hover:text-gray-600"
                        >
                            Cancelar e Voltar
                        </button>
                    </div>
                </div>
            </div>
        </div>
      );
  }

  // RENDER: VERIFYING VIEW
  if (selectedPlan && paymentStep === 'VERIFYING') {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="text-center space-y-6 animate-in zoom-in fade-in duration-300">
                <div className="relative">
                    <div className="w-20 h-20 border-4 border-gray-200 border-t-red-600 rounded-full animate-spin mx-auto"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Lock className="w-6 h-6 text-gray-400" />
                    </div>
                </div>
                <div>
                    <h2 className="text-xl font-bold text-gray-900">Verificando Pagamento...</h2>
                    <p className="text-gray-500 text-sm mt-2 max-w-xs mx-auto">
                        Estamos confirmando a transação com seu banco. Isso leva apenas alguns segundos.
                    </p>
                </div>
            </div>
        </div>
      );
  }

  // RENDER: LOGIN/REGISTER FORMS
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 animate-fade-in">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-red-600 rounded-xl flex items-center justify-center shadow-lg transform rotate-3 transition-transform hover:rotate-6">
             <PlayCircle className="text-white w-8 h-8" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            {selectedPlan ? 'Finalizar Assinatura' : 'CineStream Pro'}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {isForgotPassword 
                ? 'Recuperação de conta' 
                : isRegistering 
                    ? selectedPlan ? 'Preencha seus dados para cobrança.' : 'Crie sua conta e comece a ganhar pontos.' 
                    : (role === UserRole.CLIENT ? 'Área do Cliente' : 'Área Administrativa')
            }
          </p>
        </div>
        
        {!isForgotPassword && !selectedPlan && (
            <div className="flex bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
                <button
                    type="button"
                    onClick={() => { setIsRegistering(false); setError(''); }}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${!isRegistering ? 'bg-red-50 text-red-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Entrar
                </button>
                <button
                    type="button"
                    onClick={() => { setIsRegistering(true); setError(''); }}
                    className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${isRegistering ? 'bg-red-50 text-red-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Cadastrar
                </button>
            </div>
        )}

        {selectedPlan && (
           <button 
             onClick={onClearPlan}
             className="flex items-center text-sm text-gray-500 hover:text-gray-800 transition-colors"
           >
             <ArrowLeft className="w-4 h-4 mr-1" /> Escolher outro plano
           </button>
        )}

        <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 relative overflow-hidden">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center mb-6 animate-in fade-in slide-in-from-top-2 border border-red-100 flex items-center justify-center gap-2">
              <span className="font-bold">Erro:</span> {error}
            </div>
          )}
          
          {isForgotPassword ? (
              <div className="animate-in slide-in-from-right fade-in duration-300">
                  {resetStatus === 'success' ? (
                      <div className="text-center space-y-6">
                          <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                              <CheckCircle className="w-8 h-8 text-green-600" />
                          </div>
                          <div>
                              <h3 className="text-lg font-bold text-gray-900">E-mail Enviado!</h3>
                              <p className="text-sm text-gray-500 mt-2">
                                  Enviamos as instruções de redefinição de senha para <strong>{resetEmail}</strong>.
                              </p>
                          </div>
                          <Button fullWidth onClick={resetView}>
                              Voltar para Login
                          </Button>
                      </div>
                  ) : (
                      <form onSubmit={handleResetPassword} className="space-y-6">
                          <button 
                             type="button"
                             onClick={resetView}
                             className="text-gray-400 hover:text-gray-600 flex items-center gap-1 text-sm mb-4"
                          >
                              <ArrowLeft className="w-4 h-4" /> Voltar
                          </button>
                          <div className="text-center mb-6">
                              <div className="bg-red-50 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                                  <KeyRound className="w-6 h-6 text-red-600" />
                              </div>
                              <p className="text-sm text-gray-600">
                                  Digite seu e-mail para redefinir sua senha.
                              </p>
                          </div>
                          <Input
                              type="email"
                              label="E-mail Cadastrado"
                              placeholder="seu@email.com"
                              value={resetEmail}
                              onChange={(e) => setResetEmail(e.target.value)}
                              required
                          />
                          <Button 
                              type="submit" 
                              fullWidth 
                              disabled={resetStatus === 'sending'}
                              className={resetStatus === 'sending' ? 'opacity-80' : ''}
                          >
                              {resetStatus === 'sending' ? 'Enviando...' : 'Enviar Link'}
                          </Button>
                      </form>
                  )}
              </div>
          ) : isRegistering ? (
             <form className="space-y-4 animate-in slide-in-from-right fade-in duration-300" onSubmit={initiateCheckout}>
                 {selectedPlan && (
                    <div className="bg-red-50 border border-red-100 rounded-lg p-4 mb-4">
                        <div className="flex items-center justify-between mb-2 border-b border-red-100 pb-2">
                           <div className="flex items-center gap-2">
                              <ShoppingCart className="w-4 h-4 text-red-600" />
                              <span className="font-bold text-gray-800">Plano {selectedPlan.name}</span>
                           </div>
                           <span className="text-gray-500 line-through text-xs">
                              {discountApplied && `R$ ${selectedPlan.price.toFixed(2)}`}
                           </span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Total a pagar:</span>
                            <span className="text-xl font-bold text-red-700">R$ {finalPrice.toFixed(2)}</span>
                        </div>
                        {discountApplied && (
                            <div className="mt-2 text-xs flex items-center text-green-700 bg-green-100 px-2 py-1 rounded w-fit">
                                <Tag className="w-3 h-3 mr-1" /> Desconto de indicação aplicado!
                            </div>
                        )}
                    </div>
                 )}

                 <Input
                    label="Nome Completo"
                    placeholder="Ex: Ana Silva"
                    value={regData.name}
                    onChange={(e) => setRegData({...regData, name: e.target.value})}
                    required
                 />
                 <Input
                    type="email"
                    label="Endereço de E-mail"
                    placeholder="Ex: ana@email.com"
                    value={regData.email}
                    onChange={(e) => setRegData({...regData, email: e.target.value})}
                    required
                 />
                 <div className="grid grid-cols-2 gap-4">
                    <Input
                        label="WhatsApp"
                        placeholder="(00) 00000-0000"
                        value={regData.whatsapp}
                        onChange={(e) => setRegData({...regData, whatsapp: e.target.value})}
                        required
                    />
                    <Input
                        label="Cidade"
                        placeholder="Sua cidade"
                        value={regData.city}
                        onChange={(e) => setRegData({...regData, city: e.target.value})}
                        required
                    />
                 </div>
                 
                 <div className="pt-2">
                     <label className="block text-sm font-medium text-gray-700 mb-1">
                        Código de Indicação (Opcional)
                     </label>
                     <input
                        className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm uppercase font-mono tracking-wider"
                        placeholder="Ex: JOAO2025"
                        value={regData.referralCode}
                        onChange={(e) => setRegData({...regData, referralCode: e.target.value.toUpperCase()})}
                     />
                     {selectedPlan && selectedPlan.id === '1_MONTH' && !discountApplied && (
                         <p className="text-xs text-red-600 mt-1">
                             💡 Dica: Insira um código válido para ganhar R$ 5,00 de desconto neste plano!
                         </p>
                     )}
                 </div>

                 <Button type="submit" fullWidth className="mt-4">
                    {selectedPlan ? (
                        <>Continuar para Pagamento <ArrowLeft className="w-4 h-4 ml-2 rotate-180" /></>
                    ) : (
                        <><UserPlus className="w-4 h-4 mr-2" /> Criar Conta</>
                    )}
                 </Button>
             </form>
          ) : (
             <form className="space-y-6 animate-in slide-in-from-left fade-in duration-300" onSubmit={handleLogin}>
                <Input
                    id="email-address"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    label="Endereço de E-mail"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                />
                
                <Input
                    id="password"
                    name="password"
                    type="password"
                    label="Senha"
                    defaultValue="123456"
                    placeholder="••••••••"
                />

                <Button type="submit" fullWidth>
                    <LogIn className="w-4 h-4 mr-2" /> Entrar
                </Button>

                <div className="flex items-center justify-between text-sm pt-2">
                    <button type="button" onClick={toggleRole} className="text-red-600 hover:text-red-500 font-medium transition-colors">
                        {role === UserRole.CLIENT ? 'Acesso Administrativo' : 'Acesso Cliente'}
                    </button>
                    <button 
                        type="button"
                        onClick={() => setIsForgotPassword(true)}
                        className="text-gray-400 hover:text-red-600 transition-colors text-xs"
                    >
                        Esqueceu a senha?
                    </button>
                </div>
            </form>
          )}
        </div>

        {!isRegistering && !isForgotPassword && (
            <div className="text-center text-xs text-gray-400 mt-4">
                <p>Credenciais de Demonstração:</p>
                <p>Admin: admin@manus.ai / 123456</p>
                <p>Cliente: joao@email.com / 123456</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Auth;
