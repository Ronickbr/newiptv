
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../services/appContext';
import { 
  Copy, Gift, TrendingUp, History, CheckCircle, XCircle, Clock, 
  Share2, MessageCircle, Mail, Search, Filter, Trophy, Star, ArrowRight, Sparkles, UserPlus,
  Info, ChevronDown, ChevronUp, Zap, Tv, Smartphone, RefreshCw, Users, CreditCard, Lock
} from 'lucide-react';
import Button from './Button';
import Input from './Input';
import { ReferralStatus } from '../types';
import { SCORING_RULES } from '../services/mockData';

const ClientDashboard: React.FC = () => {
  const { currentUser, rewards, referrals, redeemReward, redemptions, config } = useApp();
  const [activeTab, setActiveTab] = useState<'rewards' | 'history'>('rewards');
  const [copySuccess, setCopySuccess] = useState(false);
  const [showRules, setShowRules] = useState(false);
  
  // States for Referral Management
  const [referralSearch, setReferralSearch] = useState('');
  const [referralFilter, setReferralFilter] = useState<'ALL' | 'APPROVED' | 'PENDING' | 'REJECTED'>('ALL');

  // Renewal Modal State
  const [selectedRenewal, setSelectedRenewal] = useState<{
      label: string;
      sub: string;
      points: number;
      price: number;
      period: string;
      color: string;
  } | null>(null);

  // Point Notification Logic
  const prevPointsRef = useRef(currentUser?.points || 0);
  const [pointNotification, setPointNotification] = useState<{show: boolean, amount: number} | null>(null);

  useEffect(() => {
      if (currentUser && currentUser.points > prevPointsRef.current) {
          const diff = currentUser.points - prevPointsRef.current;
          setPointNotification({ show: true, amount: diff });
          
          // Auto hide after 4 seconds
          const timer = setTimeout(() => {
              setPointNotification(null);
          }, 4000);
          
          return () => clearTimeout(timer);
      }
      if (currentUser) {
          prevPointsRef.current = currentUser.points;
      }
  }, [currentUser?.points]);

  if (!currentUser) return null;

  const myReferrals = referrals.filter(r => r.referrerId === currentUser.id);
  const myRedemptions = redemptions.filter(r => r.userId === currentUser.id);

  // Gamification Logic: Find next reward goal
  const sortedRewards = [...rewards].sort((a, b) => a.cost - b.cost);
  const nextReward = sortedRewards.find(r => r.cost > currentUser.points);
  const progressPercentage = nextReward 
    ? Math.min(100, (currentUser.points / nextReward.cost) * 100)
    : 100;
  
  // Calculate referrals needed
  // PRD Requirement: Equivalent in Referrals (Fixed Bonus = 25 pts)
  const REFERRAL_BONUS = SCORING_RULES.FIXED_REFERRAL_BONUS; // 25
  const pointsNeeded = nextReward ? nextReward.cost - currentUser.points : 0;
  // Use Math.ceil to round up to the nearest whole referral
  const referralsNeeded = nextReward ? Math.ceil(pointsNeeded / REFERRAL_BONUS) : 0;

  // Filter Logic
  const filteredReferrals = useMemo(() => {
    return myReferrals.filter(r => {
      const matchesSearch = r.refereeName.toLowerCase().includes(referralSearch.toLowerCase());
      const matchesStatus = referralFilter === 'ALL' || r.status === referralFilter;
      return matchesSearch && matchesStatus;
    });
  }, [myReferrals, referralSearch, referralFilter]);

  const handleCopyCode = () => {
    if (currentUser.referralCode) {
      navigator.clipboard.writeText(currentUser.referralCode);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  const handleShareWhatsapp = () => {
    if (!currentUser.referralCode) return;
    const message = `Olá! Use meu código de indicação *${currentUser.referralCode}* para ganhar descontos exclusivos no CineStream Pro!`;
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleShareEmail = () => {
    if (!currentUser.referralCode) return;
    const subject = "Um convite especial para você";
    const body = `Olá!\n\nEstou usando o CineStream Pro e adorando.\n\nUse meu código de indicação: ${currentUser.referralCode}\n\nPara ganhar benefícios exclusivos!\n\nAcesse o site e cadastre-se.`;
    const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = url;
  };

  const handleRenewalCheckout = () => {
      if (!selectedRenewal) return;
      
      // Simulate redirection to payment or WhatsApp contact
      const message = `Olá, gostaria de renovar meu plano *${selectedRenewal.label}* no valor de R$ ${selectedRenewal.price.toFixed(2)}. Meu email é ${currentUser.email}`;
      const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank');
      
      setSelectedRenewal(null);
  };

  // Scoring Rules Data for Legend (Separated)
  const renewalRules = [
      { label: 'Renovação Mensal', sub: 'Fidelidade', points: SCORING_RULES.PLAN_1_MONTH, price: 35.00, period: 'mês', color: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100' },
      { label: 'Renovação Trimestral', sub: 'Fidelidade', points: SCORING_RULES.PLAN_3_MONTHS, price: 99.00, period: 'trimestre', color: 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' },
      { label: 'Renovação Semestral', sub: 'Fidelidade', points: SCORING_RULES.PLAN_6_MONTHS, price: 180.00, period: 'semestre', color: 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100' },
      { label: 'Renovação Anual', sub: 'Fidelidade', points: SCORING_RULES.PLAN_12_MONTHS, price: 300.00, period: 'ano', color: 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100' },
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-10 relative">
      
      {/* Toast Notification for Points */}
      {pointNotification && pointNotification.show && (
          <div className="fixed top-24 right-4 z-50 animate-in slide-in-from-right fade-in duration-500">
              <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 border border-white/20">
                  <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm animate-pulse">
                      <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div>
                      <p className="font-bold text-lg">+{pointNotification.amount} Pontos!</p>
                      <p className="text-xs text-white/90 font-medium">Parabéns! Pontos adicionados ao seu saldo.</p>
                  </div>
                  <button 
                    onClick={() => setPointNotification(null)}
                    className="ml-2 hover:bg-white/20 rounded-full p-1"
                  >
                      <XCircle className="w-5 h-5 opacity-80" />
                  </button>
              </div>
          </div>
      )}

      {/* Renewal Checkout Modal */}
      {selectedRenewal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden scale-100 animate-in zoom-in-95 duration-200">
                  <div className="bg-red-600 p-6 text-white text-center">
                      <h3 className="text-xl font-bold">Renovar Plano</h3>
                      <p className="opacity-90 text-sm">Garanta seu acesso e ganhe pontos!</p>
                  </div>
                  <div className="p-6 space-y-6">
                      <div className="text-center">
                          <p className="text-gray-500 text-sm uppercase font-bold tracking-wider mb-1">{selectedRenewal.label}</p>
                          <p className="text-4xl font-extrabold text-gray-900">R$ {selectedRenewal.price.toFixed(2)}</p>
                          <p className="text-gray-400 text-sm">/{selectedRenewal.period}</p>
                      </div>

                      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
                          <div className="bg-yellow-100 p-2 rounded-full">
                              <Star className="w-5 h-5 text-yellow-600" />
                          </div>
                          <div>
                              <p className="text-sm text-yellow-800 font-bold">Recompensa de Fidelidade</p>
                              <p className="text-xs text-yellow-700">Você ganhará <span className="font-bold">+{selectedRenewal.points} pontos</span> após a confirmação.</p>
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                          <Button variant="outline" onClick={() => setSelectedRenewal(null)}>
                              Cancelar
                          </Button>
                          <Button onClick={handleRenewalCheckout} className="shadow-lg shadow-red-200">
                              Assinar <ArrowRight className="w-4 h-4 ml-1" />
                          </Button>
                      </div>
                      <p className="text-xs text-center text-gray-400">
                          Você será redirecionado para o pagamento seguro.
                      </p>
                  </div>
              </div>
          </div>
      )}

      {/* Hero / Gamification Section */}
      <div className="bg-gradient-to-r from-red-800 to-black rounded-3xl p-6 md:p-10 text-white shadow-2xl relative overflow-hidden border border-red-900/50">
        {/* Background Decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-600 opacity-10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gray-800 opacity-30 rounded-full -ml-10 -mb-10 blur-2xl"></div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
          <div className="flex-1">
             <div className="flex items-center gap-3 mb-2">
                <div className="bg-white/10 p-2 rounded-full backdrop-blur-sm">
                    <Trophy className="w-6 h-6 text-yellow-400" />
                </div>
                <h2 className="text-3xl font-bold">Olá, {currentUser.name}!</h2>
             </div>
             <div className="text-gray-200 text-lg opacity-90 max-w-lg">
               Você tem <span className="font-bold text-white text-2xl mx-1">{currentUser.points}</span> pontos.
               {nextReward ? (
                 <div className="mt-3 bg-black/30 backdrop-blur-sm rounded-lg p-3 border border-white/5">
                   <p className="text-sm">
                     Faltam <strong>{pointsNeeded}</strong> pontos para resgatar: <span className="text-yellow-400 font-semibold">{nextReward.title}</span>
                   </p>
                   <div className="flex items-center gap-2 mt-1 text-sm text-gray-400">
                      <UserPlus className="w-4 h-4" />
                      <span>Equivale a <strong className="text-white bg-red-900/50 px-1.5 py-0.5 rounded mx-1">{referralsNeeded}</strong> indicações!</span>
                   </div>
                 </div>
               ) : (
                 <span className="block text-sm mt-1 text-yellow-400 font-medium">Você já pode resgatar todos os prêmios disponíveis! Parabéns! 🎉</span>
               )}
             </div>
             
             {/* Progress Bar */}
             <div className="mt-6 max-w-md">
                <div className="flex justify-between text-xs font-semibold uppercase tracking-wider mb-1 text-gray-400">
                    <span>Progresso para o próximo prêmio</span>
                    <span>{Math.round(progressPercentage)}%</span>
                </div>
                <div className="h-3 bg-gray-900/50 rounded-full overflow-hidden backdrop-blur-sm border border-white/5">
                    <div 
                        className="h-full bg-gradient-to-r from-red-600 to-orange-600 transition-all duration-1000 ease-out rounded-full shadow-[0_0_10px_rgba(220,38,38,0.5)]"
                        style={{ width: `${progressPercentage}%` }}
                    />
                </div>
             </div>
          </div>

          {/* Share Box (Integrated) */}
          <div className="bg-black/30 backdrop-blur-md border border-white/10 p-5 rounded-2xl w-full md:w-auto md:min-w-[320px]">
             <p className="text-xs font-bold text-gray-300 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Share2 className="w-3 h-3" /> Seu Código de Indicação
             </p>
             <div className="flex items-center bg-gray-900/80 rounded-lg p-1 border border-gray-700 mb-3">
                 <span className="flex-1 text-center font-mono text-xl font-bold tracking-widest text-white py-2">
                     {currentUser.referralCode}
                 </span>
                 <button 
                    onClick={handleCopyCode}
                    className="p-2.5 bg-red-600 hover:bg-red-500 text-white rounded-md transition-all shadow-lg active:scale-95"
                 >
                    {copySuccess ? <CheckCircle className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                 </button>
             </div>
             <div className="flex gap-2">
                <Button 
                    onClick={handleShareWhatsapp} 
                    className="flex-1 bg-[#25D366] hover:bg-[#128C7E] border-none text-xs py-2 shadow-lg text-white"
                >
                    <MessageCircle className="w-3.5 h-3.5 mr-1.5" /> WhatsApp
                </Button>
                <Button 
                    onClick={handleShareEmail} 
                    className="flex-1 bg-white text-gray-900 hover:bg-gray-100 border-none text-xs py-2 shadow-lg"
                >
                    <Mail className="w-3.5 h-3.5 mr-1.5" /> E-mail
                </Button>
             </div>
          </div>
        </div>
      </div>

      {/* Stats Mini-Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
         <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="bg-blue-50 p-3 rounded-full text-blue-600">
                <TrendingUp className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-gray-500">Total de Indicações</p>
                <p className="text-xl font-bold text-gray-900">{myReferrals.length}</p>
            </div>
         </div>
         <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="bg-green-50 p-3 rounded-full text-green-600">
                <CheckCircle className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-gray-500">Indicações Aceitas</p>
                <p className="text-xl font-bold text-gray-900">{myReferrals.filter(r => r.status === 'APPROVED').length}</p>
            </div>
         </div>
         <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="bg-yellow-50 p-3 rounded-full text-yellow-600">
                <Clock className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-gray-500">Aguardando Aprovação</p>
                <p className="text-xl font-bold text-gray-900">{myReferrals.filter(r => r.status === 'PENDING').length}</p>
            </div>
         </div>
      </div>

      {/* Scoring Legend / How to Earn Points */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <button 
            onClick={() => setShowRules(!showRules)}
            className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
        >
            <div className="flex items-center gap-2 text-gray-800 font-bold">
                <div className="bg-red-100 p-1.5 rounded-full text-red-600">
                    <Info className="w-4 h-4" />
                </div>
                Como Ganhar Pontos (Tabela Atualizada)
            </div>
            {showRules ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
        </button>
        
        {showRules && (
            <div className="p-6 border-t border-gray-100 bg-white animate-in slide-in-from-top-2 fade-in">
                
                 {/* Warning about Redemption */}
                 <div className="mb-6 bg-orange-50 border-l-4 border-orange-400 p-4 rounded-r-lg flex items-start gap-3">
                    <Info className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm text-orange-800 font-bold">Atenção</p>
                        <p className="text-xs text-orange-700 mt-1">
                            A ativação de prêmios resgatados com pontos (ex: 1 Mês Grátis) <strong>não gera</strong> nova pontuação de fidelidade. Os pontos são gerados apenas mediante pagamento de renovação.
                        </p>
                    </div>
                </div>

                {/* Section 1: Referrals */}
                <div className="mb-8">
                    <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2 uppercase tracking-wide">
                        <UserPlus className="w-4 h-4 text-red-600"/> 1. Indicando Amigos
                    </h4>
                    <div className="bg-gradient-to-r from-red-50 to-white border border-red-100 p-5 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                           <div className="bg-red-100 p-2 rounded-full">
                              <Users className="w-5 h-5 text-red-600" />
                           </div>
                           <div>
                              <p className="font-bold text-gray-800 text-lg">Indicação Aprovada</p>
                              <p className="text-sm text-gray-600 mt-1 max-w-md">
                                  Ganhe pontos sempre que um amigo indicado contratar qualquer plano. 
                                  <span className="block mt-1 text-red-600 text-xs font-semibold">
                                      * Independente se ele assinar 1 mês ou 1 ano, você ganha o bônus fixo!
                                  </span>
                              </p>
                           </div>
                        </div>
                        <div className="flex flex-col items-center justify-center bg-white p-4 rounded-lg shadow-sm border border-red-100 min-w-[120px]">
                           <span className="text-xs text-gray-400 font-medium uppercase">Você ganha</span>
                           <span className="text-3xl font-extrabold text-red-600">+{SCORING_RULES.FIXED_REFERRAL_BONUS}</span>
                           <span className="text-xs font-bold text-red-600">PONTOS</span>
                        </div>
                    </div>
                </div>

                {/* Section 2: Renewals */}
                <div>
                    <h4 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-2 uppercase tracking-wide">
                        <RefreshCw className="w-4 h-4 text-blue-600"/> 2. Renovando Seu Plano
                    </h4>
                    <p className="text-xs text-gray-500 mb-4 ml-1">
                        Clique em um plano abaixo para renovar e ganhar pontos.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {renewalRules.map((rule, idx) => (
                            <div 
                                key={idx} 
                                onClick={() => setSelectedRenewal(rule)}
                                className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all hover:shadow-lg hover:-translate-y-1 cursor-pointer ${rule.color} bg-opacity-30 relative group`}
                            >
                                <span className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <CreditCard className="w-4 h-4" />
                                </span>
                                <span className="text-sm font-bold text-gray-800">{rule.label}</span>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl font-extrabold text-gray-900">+{rule.points}</span>
                                    <span className="text-xs font-bold text-gray-500">pts</span>
                                </div>
                                <div className="mt-2 text-xs font-bold bg-white/60 px-2 py-1 rounded text-gray-700">
                                    R$ {rule.price.toFixed(2)}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}
      </div>

      {/* Tabs Navigation */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-1.5 flex space-x-2">
        <button
          className={`flex-1 flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
            activeTab === 'rewards'
              ? 'bg-red-600 text-white shadow-md'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`}
          onClick={() => setActiveTab('rewards')}
        >
          <Gift className="w-4 h-4 mr-2" />
          Prêmios Disponíveis
        </button>
        <button
          className={`flex-1 flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
            activeTab === 'history'
              ? 'bg-red-600 text-white shadow-md'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`}
          onClick={() => setActiveTab('history')}
        >
          <History className="w-4 h-4 mr-2" />
          Meus Indicados ({myReferrals.length})
        </button>
      </div>

      {/* REWARDS TAB */}
      {activeTab === 'rewards' && (
        <div className="animate-in slide-in-from-bottom-2 fade-in duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rewards.map((reward) => (
              <div key={reward.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col group hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="h-48 overflow-hidden relative">
                  <img src={reward.imageUrl} alt={reward.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold shadow-sm text-gray-800 border border-gray-100">
                      {reward.cost} pontos
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-lg font-bold text-gray-900 group-hover:text-red-600 transition-colors">{reward.title}</h3>
                  <p className="text-sm text-gray-500 mt-2 mb-6 flex-1">{reward.description}</p>
                  
                  {currentUser.points >= reward.cost ? (
                      <Button 
                        fullWidth
                        onClick={() => redeemReward(currentUser.id, reward.id)}
                        className="shadow-lg shadow-red-200"
                      >
                        Resgatar Agora <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                  ) : (
                      <div className="w-full bg-gray-100 text-gray-400 py-2 rounded-lg text-center text-sm font-medium border border-gray-200 select-none flex items-center justify-center gap-2">
                          <Lock className="w-4 h-4" />
                          Faltam {reward.cost - currentUser.points} pts
                      </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {myRedemptions.length > 0 && (
              <div className="mt-12">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <Gift className="w-5 h-5 text-red-500" /> Seus Resgates Recentes
                  </h3>
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                      <div className="divide-y divide-gray-100">
                          {myRedemptions.map(r => (
                              <div key={r.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                  <div className="flex items-center gap-3">
                                      <div className={`p-2 rounded-full ${r.status === 'PROCESSED' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                          <Gift className="w-4 h-4" />
                                      </div>
                                      <div>
                                          <p className="font-medium text-gray-900">{r.rewardTitle}</p>
                                          <p className="text-xs text-gray-500">{new Date(r.date).toLocaleDateString()}</p>
                                      </div>
                                  </div>
                                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${r.status === 'PROCESSED' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                      {r.status === 'PROCESSED' ? 'Entregue' : 'Processando'}
                                  </span>
                              </div>
                          ))}
                      </div>
                  </div>
              </div>
          )}
        </div>
      )}

      {/* HISTORY TAB */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden animate-in slide-in-from-bottom-2 fade-in duration-300">
           {/* Filters Bar */}
           <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row gap-4 justify-between items-center">
               <div className="relative w-full md:w-64">
                   <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                   <input 
                      type="text"
                      placeholder="Buscar indicado..." 
                      className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-shadow outline-none"
                      value={referralSearch}
                      onChange={(e) => setReferralSearch(e.target.value)}
                   />
               </div>
               
               <div className="flex bg-white rounded-lg border border-gray-200 p-1 shadow-sm w-full md:w-auto overflow-x-auto">
                   {(['ALL', 'APPROVED', 'PENDING', 'REJECTED'] as const).map(status => (
                       <button
                          key={status}
                          onClick={() => setReferralFilter(status)}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap ${
                              referralFilter === status 
                              ? 'bg-gray-900 text-white shadow-sm' 
                              : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                          }`}
                       >
                           {status === 'ALL' ? 'Todos' : 
                            status === 'APPROVED' ? 'Aprovados' : 
                            status === 'PENDING' ? 'Pendentes' : 'Recusados'}
                       </button>
                   ))}
               </div>
           </div>

           {/* Referrals List */}
          {filteredReferrals.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {filteredReferrals.map((referral) => (
                <div key={referral.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between hover:bg-gray-50 transition-colors group">
                  <div className="flex items-center gap-4 mb-3 md:mb-0">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold shadow-sm ${
                        referral.status === 'APPROVED' ? 'bg-green-100 text-green-600' :
                        referral.status === 'PENDING' ? 'bg-yellow-100 text-yellow-600' :
                        'bg-red-100 text-red-600'
                    }`}>
                        {referral.refereeName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <p className="font-bold text-gray-900 group-hover:text-red-600 transition-colors">{referral.refereeName}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {new Date(referral.date).toLocaleDateString()}
                        </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-auto pl-14 md:pl-0">
                     <span className="text-sm text-gray-500">{referral.refereeEmail}</span>
                     
                     {referral.status === 'APPROVED' && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-100 shadow-sm">
                        <CheckCircle className="w-3 h-3 mr-1.5" /> Aprovado
                      </span>
                    )}
                    {referral.status === 'PENDING' && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-yellow-50 text-yellow-700 border border-yellow-100 shadow-sm">
                        <Clock className="w-3 h-3 mr-1.5" /> Analisando
                      </span>
                    )}
                    {referral.status === 'REJECTED' && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-100 shadow-sm">
                        <XCircle className="w-3 h-3 mr-1.5" /> Recusado
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center">
                <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-gray-900 font-medium mb-1">Nenhum indicado encontrado</h3>
                <p className="text-gray-500 text-sm">Tente ajustar seus filtros ou compartilhe seu código para começar!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ClientDashboard;
