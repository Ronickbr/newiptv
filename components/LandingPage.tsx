
import React, { useState } from 'react';
import { Tv, Zap, Shield, Smartphone, Check, Star, PlayCircle, ArrowRight, Trophy, Gift, Crown, Users, MessageCircle, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import Button from './Button';

interface LandingPageProps {
  onPlanSelect: (plan: { name: string; price: number; id: string }) => void;
  onLoginClick: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onPlanSelect, onLoginClick }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const plans = [
    { 
      id: '1_MONTH', 
      name: 'Mensal', 
      price: 35, 
      period: 'mês', 
      features: ['1 Tela', 'Qualidade 4K/FHD', 'Sem travamentos', 'Suporte Prioritário'],
      popular: false 
    },
    { 
      id: '3_MONTHS', 
      name: 'Trimestral', 
      price: 99, 
      period: 'trimestre', 
      features: ['1 Tela', 'Qualidade 4K/FHD', 'Economize R$ 6,00', 'Suporte Prioritário'],
      popular: true 
    },
    { 
      id: '6_MONTHS', 
      name: 'Semestral', 
      price: 180, 
      period: 'semestre', 
      features: ['1 Tela', 'Qualidade 4K/FHD', 'Economize R$ 30,00', 'Conteúdo Adulto (Opcional)'],
      popular: false 
    },
    { 
      id: '12_MONTHS', 
      name: 'Anual', 
      price: 300, 
      period: 'ano', 
      features: ['1 Tela', 'Qualidade 4K/FHD', 'Economize R$ 120,00', 'Melhor Custo-Benefício'],
      popular: false 
    },
  ];

  const testimonials = [
    { name: "Ricardo M.", role: "Cliente há 6 meses", text: "Já testei vários, mas o CineStream é o único que não trava na hora do jogo. Recomendo demais!", stars: 5 },
    { name: "Fernanda S.", role: "Cliente há 1 ano", text: "O sistema de pontos é genial. Já ganhei 3 meses grátis só indicando para minha família. Nunca vi isso em outro lugar.", stars: 5 },
    { name: "Pedro H.", role: "Cliente há 2 meses", text: "Suporte muito rápido. Tive dúvida na instalação na TV e me ajudaram em 5 minutos no WhatsApp.", stars: 5 }
  ];

  const faqs = [
    { question: "Preciso de fidelidade ou contrato?", answer: "Não! Nossos planos são pré-pagos. Você paga pelo tempo que quiser usar (mensal, trimestral, etc) sem multas ou contratos longos." },
    { question: "Em quais dispositivos funciona?", answer: "Funciona em Smart TVs (Samsung, LG, Android TV), TV Box, Celulares (Android/iOS), Computadores, Tablets e Fire Stick." },
    { question: "A qualidade é boa mesmo? Preciso de internet rápida?", answer: "Sim! Oferecemos canais em SD, HD, Full HD e 4K. Recomendamos uma internet de pelo menos 10MB para canais HD e 30MB para 4K." },
    { question: "Como funciona o sistema de indicação?", answer: "Ao se cadastrar, você ganha um código único. Quando um amigo usa seu código, você ganha pontos e ele ganha desconto. Esses pontos podem ser trocados por mensalidades grátis ou aparelhos." },
    { question: "Como recebo meu acesso?", answer: "Após a confirmação do pagamento, o sistema libera seu acesso automaticamente e você pode visualizar seus dados no painel do cliente." }
  ];

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-red-600 selection:text-white">
      {/* Header */}
      <nav className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center relative z-20">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-br from-red-600 to-red-900 p-2 rounded-lg shadow-lg shadow-red-600/20">
            <PlayCircle className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">CineStream <span className="text-red-600">Pro</span></span>
        </div>
        <button 
          onClick={onLoginClick}
          className="text-gray-300 hover:text-white font-medium transition-colors hover:bg-white/10 px-4 py-2 rounded-md"
        >
          Área do Cliente
        </button>
      </nav>

      {/* Hero Section */}
      <header className="relative py-20 lg:py-28 overflow-hidden">
        {/* Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-600/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black to-transparent z-10"></div>
        
        <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-900/20 border border-red-500/20 text-red-400 text-sm font-semibold mb-8 animate-fade-in backdrop-blur-md">
            <Star className="w-4 h-4 fill-red-400" />
            <span>Eleito o sistema mais estável de 2025</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight tracking-tight">
            O Cinema Dentro da <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-800">Sua Casa</span>
          </h1>
          
          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Acesse mais de 80.000 conteúdos entre canais, filmes e séries. 
            Qualidade 4K, sem travamentos e compatível com sua Smart TV, TV Box ou Celular.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button 
              onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-red-600 hover:bg-red-700 text-lg px-8 py-4 rounded-full shadow-lg shadow-red-900/50 border-none"
            >
              Ver Planos Disponíveis
            </Button>
            <Button 
              variant="secondary"
              onClick={onLoginClick}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/10 text-lg px-8 py-4 rounded-full backdrop-blur-sm"
            >
              Já tenho conta
            </Button>
          </div>
        </div>
      </header>

      {/* EXCLUSIVE LOYALTY SECTION - THE DIFFERENTIATOR */}
      <section className="py-16 bg-gradient-to-r from-neutral-900 via-neutral-900 to-black border-y border-red-900/30 relative overflow-hidden">
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
             <Trophy className="w-64 h-64 text-yellow-500" />
          </div>

          <div className="max-w-7xl mx-auto px-6 relative z-10">
              <div className="flex flex-col lg:flex-row items-center gap-12">
                  <div className="flex-1 space-y-6">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-yellow-500/10 text-yellow-500 text-xs font-bold uppercase tracking-widest border border-yellow-500/20">
                          <Crown className="w-4 h-4" /> Diferencial Exclusivo
                      </div>
                      <h2 className="text-3xl md:text-5xl font-extrabold text-white leading-tight">
                          A Única Plataforma que <br />
                          <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">Te Paga para Assistir</span>
                      </h2>
                      <p className="text-gray-300 text-lg">
                          Enquanto outras plataformas apenas cobram mensalidade, o <strong className="text-white">CineStream Pro</strong> valoriza você. 
                          Somos o único serviço com um sistema integrado de gamificação.
                      </p>
                      
                      <div className="space-y-4 pt-4">
                          <div className="flex items-start gap-4">
                              <div className="bg-red-600/20 p-3 rounded-xl">
                                  <Users className="w-6 h-6 text-red-500" />
                              </div>
                              <div>
                                  <h4 className="text-white font-bold text-lg">Indique e Ganhe</h4>
                                  <p className="text-gray-400 text-sm">Convide amigos e ganhe pontos por cada indicação. Troque por meses grátis.</p>
                              </div>
                          </div>
                          <div className="flex items-start gap-4">
                              <div className="bg-yellow-600/20 p-3 rounded-xl">
                                  <Gift className="w-6 h-6 text-yellow-500" />
                              </div>
                              <div>
                                  <h4 className="text-white font-bold text-lg">Fidelidade Real</h4>
                                  <p className="text-gray-400 text-sm">Cada renovação de plano gera pontos. Acumule e troque por prêmios físicos como TV Box.</p>
                              </div>
                          </div>
                      </div>
                  </div>

                  {/* Visual Card */}
                  <div className="flex-1 w-full max-w-md">
                      <div className="bg-gradient-to-br from-gray-800 to-black p-1 rounded-2xl shadow-2xl transform rotate-2 hover:rotate-0 transition-all duration-500 border border-gray-700">
                          <div className="bg-black rounded-xl p-6 relative overflow-hidden">
                              <div className="absolute top-0 right-0 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">
                                  SEU SALDO
                              </div>
                              <div className="flex items-center gap-3 mb-6">
                                  <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center">
                                      <Trophy className="w-6 h-6 text-yellow-500" />
                                  </div>
                                  <div>
                                      <p className="text-gray-400 text-xs uppercase font-bold">Pontos Acumulados</p>
                                      <p className="text-3xl font-extrabold text-white">1.250 <span className="text-yellow-500 text-sm">pts</span></p>
                                  </div>
                              </div>
                              <div className="space-y-3">
                                  <div className="flex items-center justify-between p-3 bg-gray-900 rounded-lg border border-gray-800">
                                      <div className="flex items-center gap-3">
                                          <Gift className="w-8 h-8 text-red-500" />
                                          <span className="text-sm font-medium">1 Mês Grátis</span>
                                      </div>
                                      <button className="text-xs bg-white text-black px-2 py-1 rounded font-bold">Resgatar</button>
                                  </div>
                                  <div className="flex items-center justify-between p-3 bg-gray-900 rounded-lg border border-gray-800">
                                      <div className="flex items-center gap-3">
                                          <Tv className="w-8 h-8 text-purple-500" />
                                          <span className="text-sm font-medium">Aparelho TV Box</span>
                                      </div>
                                      <button className="text-xs bg-gray-700 text-gray-400 px-2 py-1 rounded font-bold cursor-not-allowed">Bloqueado</button>
                                  </div>
                              </div>
                              <div className="mt-6 pt-4 border-t border-gray-800 text-center">
                                  <p className="text-xs text-gray-500">Exemplo real do painel do cliente</p>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-neutral-900/30 border-y border-white/5 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="p-6 bg-gradient-to-b from-gray-900 to-black rounded-2xl border border-gray-800 hover:border-red-600/50 transition-all group duration-300 hover:-translate-y-1">
              <div className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center mb-4 group-hover:bg-red-600/20 transition-colors">
                <Tv className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-lg font-bold mb-2">Todos os Canais</h3>
              <p className="text-gray-400 text-sm">Esportes, Notícias, Infantis e Filmes. A grade completa liberada.</p>
            </div>
            <div className="p-6 bg-gradient-to-b from-gray-900 to-black rounded-2xl border border-gray-800 hover:border-red-600/50 transition-all group duration-300 hover:-translate-y-1">
              <div className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center mb-4 group-hover:bg-red-600/20 transition-colors">
                <Zap className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-lg font-bold mb-2">Zero Travamentos</h3>
              <p className="text-gray-400 text-sm">Servidores dedicados de alta performance com tecnologia anti-buffer.</p>
            </div>
            <div className="p-6 bg-gradient-to-b from-gray-900 to-black rounded-2xl border border-gray-800 hover:border-red-600/50 transition-all group duration-300 hover:-translate-y-1">
              <div className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center mb-4 group-hover:bg-red-600/20 transition-colors">
                <Smartphone className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-lg font-bold mb-2">Multi-Dispositivo</h3>
              <p className="text-gray-400 text-sm">Assista na TV, Celular, Tablet, Computador ou TV Box onde quiser.</p>
            </div>
            <div className="p-6 bg-gradient-to-b from-gray-900 to-black rounded-2xl border border-gray-800 hover:border-red-600/50 transition-all group duration-300 hover:-translate-y-1">
              <div className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center mb-4 group-hover:bg-red-600/20 transition-colors">
                <Shield className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-lg font-bold mb-2">Suporte 24/7</h3>
              <p className="text-gray-400 text-sm">Equipe pronta para te ajudar a configurar e resolver qualquer dúvida.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 relative bg-black">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Escolha seu Plano Ideal</h2>
            <p className="text-gray-400">Liberação imediata após a confirmação do pagamento.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((plan) => (
              <div 
                key={plan.id}
                className={`relative rounded-3xl p-6 flex flex-col transition-all hover:-translate-y-2 duration-300 ${
                  plan.popular 
                    ? 'bg-gradient-to-b from-gray-800 to-gray-900 border-2 border-red-600 shadow-2xl shadow-red-900/20' 
                    : 'bg-gray-900 border border-gray-800 hover:border-gray-700'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg">
                    Mais Escolhido
                  </div>
                )}
                
                <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-sm text-gray-400">R$</span>
                  <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                  <span className="text-gray-500">/{plan.period}</span>
                </div>

                <ul className="space-y-4 mb-8 flex-1">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-3 text-gray-300 text-sm">
                      <div className="bg-red-500/10 p-1 rounded-full">
                         <Check className="w-3 h-3 text-red-500 flex-shrink-0" />
                      </div>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => onPlanSelect(plan)}
                  className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 group ${
                    plan.popular
                      ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-900/40'
                      : 'bg-white hover:bg-gray-200 text-black'
                  }`}
                >
                  Quero este plano <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                
                {plan.id === '1_MONTH' && (
                  <p className="text-xs text-center text-gray-500 mt-4">
                    Possui cupom? Desconto na próxima tela.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-neutral-900 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Quem usa, recomenda</h2>
            <p className="text-gray-400">Junte-se a milhares de clientes satisfeitos em todo o Brasil.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div key={idx} className="bg-black p-8 rounded-2xl border border-gray-800 relative">
                 <div className="absolute -top-4 left-8 bg-red-600 p-2 rounded-lg">
                    <MessageCircle className="w-6 h-6 text-white" />
                 </div>
                 <div className="flex gap-1 mb-4 mt-2">
                    {[...Array(t.stars)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    ))}
                 </div>
                 <p className="text-gray-300 italic mb-6 leading-relaxed">"{t.text}"</p>
                 <div>
                    <p className="font-bold text-white">{t.name}</p>
                    <p className="text-sm text-gray-500">{t.role}</p>
                 </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-black">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-12">
             <div className="inline-flex items-center justify-center p-3 bg-gray-900 rounded-full mb-4">
                <HelpCircle className="w-6 h-6 text-gray-400" />
             </div>
             <h2 className="text-3xl font-bold mb-4">Perguntas Frequentes</h2>
          </div>
          <div className="space-y-4">
             {faqs.map((faq, idx) => (
               <div key={idx} className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800">
                  <button 
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-800 transition-colors"
                  >
                     <span className="font-bold text-lg text-white">{faq.question}</span>
                     {openFaq === idx ? <ChevronUp className="w-5 h-5 text-red-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
                  </button>
                  {openFaq === idx && (
                    <div className="px-6 pb-6 pt-0 text-gray-400 leading-relaxed border-t border-gray-800/50 mt-2">
                       <div className="pt-4">{faq.answer}</div>
                    </div>
                  )}
               </div>
             ))}
          </div>
        </div>
      </section>

      <footer className="py-8 text-center text-gray-600 text-sm border-t border-gray-800 bg-black">
        <p>&copy; 2025 CineStream Pro. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
