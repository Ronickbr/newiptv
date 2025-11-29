
import React, { useState, useMemo } from 'react';
import { useApp } from '../services/appContext';
import { 
  Users, Gift, AlertCircle, Check, X, Settings, Plus, 
  LayoutDashboard, List, PackageCheck, Coins, Search, UserCheck, RefreshCw,
  Pencil, Trash2, Image as ImageIcon, Save, XCircle, CheckCircle, CreditCard, Box
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import Button from './Button';
import Input from './Input';
import { ReferralStatus, Reward } from '../types';
import { SCORING_RULES } from '../services/mockData';

type TabType = 'overview' | 'referrals' | 'users' | 'rewards' | 'redemptions';

// Modal component for selecting points/plan
const PlanSelectionModal: React.FC<{
    isOpen: boolean;
    title: string;
    onClose: () => void;
    onSelect: (points: number, planName: string) => void;
}> = ({ isOpen, title, onClose, onSelect }) => {
    if (!isOpen) return null;

    const plans = [
        { name: '1 Mês', points: SCORING_RULES.PLAN_1_MONTH, color: 'bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200' },
        { name: '3 Meses', points: SCORING_RULES.PLAN_3_MONTHS, color: 'bg-green-50 text-green-700 hover:bg-green-100 border-green-200' },
        { name: '6 Meses', points: SCORING_RULES.PLAN_6_MONTHS, color: 'bg-purple-50 text-purple-700 hover:bg-purple-100 border-purple-200' },
        { name: '12 Meses', points: SCORING_RULES.PLAN_12_MONTHS, color: 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border-yellow-200' },
        { name: 'Aparelho', points: SCORING_RULES.DEVICE_PURCHASE, color: 'bg-gray-50 text-gray-700 hover:bg-gray-100 border-gray-200' },
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden scale-100 animate-in zoom-in-95 duration-200">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 className="text-lg font-bold text-gray-900">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <XCircle className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6">
                    <p className="text-sm text-gray-500 mb-5 font-medium">Selecione o plano para calcular a pontuação:</p>
                    <div className="grid grid-cols-2 gap-3">
                        {plans.map((plan) => (
                            <button
                                key={plan.name}
                                onClick={() => onSelect(plan.points, plan.name)}
                                className={`${plan.color} border p-4 rounded-xl font-medium transition-all hover:shadow-md flex flex-col items-center justify-center gap-1 group`}
                            >
                                <span className="text-lg group-hover:scale-105 transition-transform">{plan.name}</span>
                                <span className="text-xs font-bold opacity-80 bg-white/50 px-2 py-0.5 rounded-full">+{plan.points} pts</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const AdminDashboard: React.FC = () => {
  const { 
    referrals, 
    users, 
    config, 
    updateReferralStatus, 
    updateConfig, 
    rewards, 
    addReward,
    updateReward,
    deleteReward,
    redemptions,
    processRedemption,
    updateUserPoints,
    registerRenewal,
    renewals
  } = useApp();

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  
  // Reward Management State
  const [rewardFormData, setRewardFormData] = useState<Omit<Reward, 'id'>>({ 
      title: '', description: '', cost: 100, imageUrl: 'https://picsum.photos/300/200' 
  });
  const [editingRewardId, setEditingRewardId] = useState<string | null>(null);
  const [showRewardForm, setShowRewardForm] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');

  // Action Logic State
  const [actionModal, setActionModal] = useState<{
      isOpen: boolean;
      type: 'APPROVE_REFERRAL' | 'RENEWAL';
      targetId: string;
      targetName: string;
  }>({ isOpen: false, type: 'APPROVE_REFERRAL', targetId: '', targetName: '' });

  // Stats
  const pendingReferrals = referrals.filter(r => r.status === ReferralStatus.PENDING);
  const pendingRedemptions = redemptions.filter(r => r.status === 'PENDING');
  const totalApproved = referrals.filter(r => r.status === ReferralStatus.APPROVED).length;
  const totalUsers = users.filter(u => u.role === 'CLIENT').length;

  // Chart Data Processing
  const barChartData = [
    { name: 'Jan', referrals: 4 },
    { name: 'Fev', referrals: 3 },
    { name: 'Mar', referrals: 2 },
    { name: 'Abr', referrals: referrals.length },
  ];

  const pieChartData = [
    { name: 'Aprovadas', value: totalApproved },
    { name: 'Pendentes', value: pendingReferrals.length },
    { name: 'Recusadas', value: referrals.filter(r => r.status === ReferralStatus.REJECTED).length },
  ];
  
  // New Chart: User Growth by Month
  const userGrowthData = useMemo(() => {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const currentYear = new Date().getFullYear();
    
    // Initialize array with 0s
    const data = months.map(m => ({ name: m, users: 0 }));

    users.forEach(user => {
        if (user.role === 'CLIENT' && user.joinedDate) {
            const date = new Date(user.joinedDate);
            // Consider users from this year or display general distribution based on month index
            if (date.getFullYear() === currentYear) {
                const monthIndex = date.getMonth();
                if (data[monthIndex]) {
                    data[monthIndex].users += 1;
                }
            }
        }
    });

    return data.slice(0, 6); 
  }, [users]);

  // Red Theme Colors
  const COLORS = ['#10B981', '#F59E0B', '#EF4444'];

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
      setNotification({ message, type });
      setTimeout(() => setNotification(null), 4000);
  };

  const handleSaveReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRewardId) {
        updateReward(editingRewardId, rewardFormData);
        showNotification('Prêmio atualizado com sucesso!');
    } else {
        addReward(rewardFormData);
        showNotification('Prêmio criado com sucesso!');
    }
    
    // Reset Form
    setShowRewardForm(false);
    setEditingRewardId(null);
    setRewardFormData({ title: '', description: '', cost: 100, imageUrl: 'https://picsum.photos/300/200' });
  };

  const handleEditReward = (reward: Reward) => {
      setRewardFormData({
          title: reward.title,
          description: reward.description,
          cost: reward.cost,
          imageUrl: reward.imageUrl
      });
      setEditingRewardId(reward.id);
      setShowRewardForm(true);
  };

  const handleDeleteReward = (id: string) => {
      if (window.confirm('Tem certeza que deseja excluir este prêmio?')) {
          deleteReward(id);
          showNotification('Prêmio excluído.', 'error');
      }
  };

  const handleCancelEdit = () => {
      setShowRewardForm(false);
      setEditingRewardId(null);
      setRewardFormData({ title: '', description: '', cost: 100, imageUrl: 'https://picsum.photos/300/200' });
  };

  const handleAdjustPoints = (userId: string, currentPoints: number) => {
      const amountStr = prompt('Digite a quantidade de pontos para ADICIONAR (use número negativo para remover):', '0');
      if (amountStr) {
          const amount = parseInt(amountStr);
          if (!isNaN(amount) && amount !== 0) {
              updateUserPoints(userId, amount);
              showNotification(`Saldo ajustado em ${amount} pontos com sucesso.`);
          }
      }
  };

  // Trigger Plan Selection for Renewal
  const initiateRenewal = (userId: string, userName: string) => {
      setActionModal({
          isOpen: true,
          type: 'RENEWAL',
          targetId: userId,
          targetName: userName
      });
  };

  // Trigger Plan Selection for Referral Approval
  const initiateReferralApproval = (referralId: string, refereeName: string) => {
      setActionModal({
          isOpen: true,
          type: 'APPROVE_REFERRAL',
          targetId: referralId,
          targetName: refereeName
      });
  };

  const handlePlanSelection = (points: number, planName: string) => {
      if (actionModal.type === 'RENEWAL') {
          registerRenewal(actionModal.targetId, points);
          showNotification(`Renovação (${planName}) confirmada para ${actionModal.targetName}! +${points} pontos.`);
      } else if (actionModal.type === 'APPROVE_REFERRAL') {
          updateReferralStatus(actionModal.targetId, ReferralStatus.APPROVED, points);
          showNotification(`Indicação de ${actionModal.targetName} aprovada (Plano ${planName})! +${points} pontos.`);
      }
      setActionModal({ ...actionModal, isOpen: false });
  };

  const renderOverview = () => (
    <div className="space-y-6 animate-fade-in">
       {/* Stats Cards */}
       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Total Clientes</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{totalUsers}</p>
            </div>
            <Users className="w-8 h-8 text-red-100 text-opacity-80 text-red-600" />
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Indicações Totais</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{referrals.length}</p>
            </div>
            <List className="w-8 h-8 text-red-100 text-opacity-80 text-red-600" />
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Aguardando Aprov.</p>
              <p className="text-2xl font-bold text-yellow-600 mt-1">{pendingReferrals.length}</p>
            </div>
            <AlertCircle className="w-8 h-8 text-yellow-100 text-opacity-80" />
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase">Resgates Pendentes</p>
              <p className="text-2xl font-bold text-purple-600 mt-1">{pendingRedemptions.length}</p>
            </div>
            <PackageCheck className="w-8 h-8 text-purple-100 text-opacity-80" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="font-bold text-gray-800 mb-4">Evolução de Indicações</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barChartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                        <Tooltip />
                        <Bar dataKey="referrals" fill="#DC2626" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="font-bold text-gray-800 mb-4">Status das Indicações</h3>
            <div className="h-64 flex justify-center">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={pieChartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {pieChartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
        
        {/* New Chart: User Distribution */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="font-bold text-gray-800 mb-4">Novos Usuários (2025)</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={userGrowthData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                        <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                        <Tooltip cursor={{fill: '#f3f4f6'}} />
                        <Bar name="Usuários" dataKey="users" fill="#991B1B" radius={[4, 4, 0, 0]} barSize={50} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>
    </div>
  );

  const renderReferrals = () => (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-fade-in">
          <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input 
                    type="text" 
                    placeholder="Buscar por nome ou email..."
                    className="pl-9 pr-4 py-2 w-full border border-gray-300 rounded-lg text-sm focus:ring-red-500 focus:border-red-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
          </div>
          <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                      <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Indicado</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Indicador</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                      </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                      {referrals
                        .filter(r => 
                            r.refereeName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            r.refereeEmail.toLowerCase().includes(searchTerm.toLowerCase())
                        )
                        .map(referral => (
                          <tr key={referral.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm font-medium text-gray-900">{referral.refereeName}</div>
                                  <div className="text-sm text-gray-500">{referral.refereeEmail}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm text-gray-900">
                                      {users.find(u => u.id === referral.referrerId)?.name || 'Desconhecido'}
                                  </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {new Date(referral.date).toLocaleDateString()}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                      ${referral.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 
                                        referral.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : 
                                        'bg-red-100 text-red-800'}`}>
                                      {referral.status === 'APPROVED' ? 'Aprovado' : referral.status === 'PENDING' ? 'Pendente' : 'Recusado'}
                                  </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                  {referral.status === 'PENDING' && (
                                      <div className="flex justify-end gap-2">
                                          <button 
                                              onClick={() => initiateReferralApproval(referral.id, referral.refereeName)}
                                              className="bg-green-100 text-green-700 hover:bg-green-200 px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-colors"
                                              title="Aprovar e Selecionar Plano"
                                          >
                                              <Check className="w-4 h-4" /> Aprovar
                                          </button>
                                          <button 
                                              onClick={() => {
                                                  updateReferralStatus(referral.id, ReferralStatus.REJECTED);
                                                  showNotification('Indicação rejeitada.', 'error');
                                              }}
                                              className="p-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-md transition-colors"
                                              title="Rejeitar"
                                          >
                                              <X className="w-4 h-4" />
                                          </button>
                                      </div>
                                  )}
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
      </div>
  );

  const renderUsers = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-fade-in">
        <div className="p-4 border-b border-gray-100">
            <h3 className="font-bold text-gray-800">Base de Clientes</h3>
        </div>
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nome</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Entrada</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Renovações</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pontos</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {users.filter(u => u.role === 'CLIENT').map(user => {
                        const userRenewals = renewals.filter(r => r.userId === user.id).length;
                        return (
                        <tr key={user.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{user.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-gray-500">{user.email}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-gray-500 text-sm">
                                {user.joinedDate ? new Date(user.joinedDate).toLocaleDateString() : '-'}
                            </td>
                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${userRenewals > 0 ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                    {userRenewals}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-red-600 font-bold">{user.points}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-right flex items-center justify-end gap-2">
                                <button 
                                    onClick={() => initiateRenewal(user.id, user.name)}
                                    className="bg-red-50 text-red-700 hover:bg-red-100 px-3 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-colors border border-red-200"
                                    title="Renovar Assinatura"
                                >
                                    <RefreshCw className="w-3.5 h-3.5" /> Renovar
                                </button>
                                <button 
                                    onClick={() => handleAdjustPoints(user.id, user.points)}
                                    className="text-gray-500 hover:text-red-600 p-1.5 hover:bg-gray-100 rounded transition-colors"
                                    title="Ajustar Pontos Manualmente"
                                >
                                    <Coins className="w-4 h-4" />
                                </button>
                            </td>
                        </tr>
                    )})}
                </tbody>
            </table>
        </div>
    </div>
  );

  const renderRedemptions = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-fade-in">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-bold text-gray-800">Solicitações de Resgate</h3>
            <span className="text-xs font-medium bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                {pendingRedemptions.length} pendentes
            </span>
        </div>
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prêmio</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Custo</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ação</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {redemptions.map(r => (
                        <tr key={r.id} className="hover:bg-gray-50">
                             <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                 {users.find(u => u.id === r.userId)?.name || 'Desconhecido'}
                             </td>
                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{r.rewardTitle}</td>
                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{r.cost} pts</td>
                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(r.date).toLocaleDateString()}</td>
                             <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                      ${r.status === 'PROCESSED' ? 'bg-gray-100 text-gray-800' : 'bg-purple-100 text-purple-800'}`}>
                                      {r.status === 'PROCESSED' ? 'Entregue' : 'Pendente'}
                                </span>
                             </td>
                             <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                 {r.status === 'PENDING' && (
                                     <Button size="sm" onClick={() => {
                                         processRedemption(r.id);
                                         showNotification('Resgate processado!');
                                     }}>
                                         Marcar como Entregue
                                     </Button>
                                 )}
                             </td>
                        </tr>
                    ))}
                    {redemptions.length === 0 && (
                        <tr>
                            <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                Nenhuma solicitação de resgate encontrada.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
  );

  const renderRewards = () => (
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <div>
                <h3 className="font-bold text-gray-800">Catálogo de Prêmios</h3>
                <p className="text-sm text-gray-500">Gerencie os itens disponíveis para troca.</p>
            </div>
            {!showRewardForm && (
                <Button size="sm" onClick={() => {
                    setEditingRewardId(null);
                    setRewardFormData({ title: '', description: '', cost: 100, imageUrl: 'https://picsum.photos/300/200' });
                    setShowRewardForm(true);
                }}>
                    <Plus className="w-4 h-4 mr-1" /> Novo Prêmio
                </Button>
            )}
        </div>

        {showRewardForm && (
            <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 shadow-inner flex flex-col lg:flex-row gap-8 animate-in slide-in-from-top-4 fade-in duration-300">
                <form onSubmit={handleSaveReward} className="flex-1 space-y-4">
                    <div className="flex items-center justify-between">
                         <h4 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                             {editingRewardId ? <Pencil className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                             {editingRewardId ? 'Editar Prêmio' : 'Adicionar Novo Prêmio'}
                         </h4>
                         <button type="button" onClick={handleCancelEdit} className="text-gray-400 hover:text-gray-600">
                             <XCircle className="w-5 h-5" />
                         </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input 
                            placeholder="Nome do Prêmio" 
                            label="Título"
                            value={rewardFormData.title}
                            onChange={(e) => setRewardFormData({...rewardFormData, title: e.target.value})}
                            required
                        />
                        <Input 
                            type="number"
                            label="Custo (Pontos)"
                            placeholder="Ex: 100" 
                            value={rewardFormData.cost}
                            onChange={(e) => setRewardFormData({...rewardFormData, cost: parseInt(e.target.value)})}
                            required
                        />
                    </div>
                    <div className="w-full">
                        <Input 
                            label="URL da Imagem"
                            placeholder="https://..." 
                            value={rewardFormData.imageUrl}
                            onChange={(e) => setRewardFormData({...rewardFormData, imageUrl: e.target.value})}
                            required
                        />
                    </div>
                    <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                         <textarea 
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500 text-sm"
                            rows={3}
                            placeholder="Descreva o prêmio..."
                            value={rewardFormData.description}
                            onChange={(e) => setRewardFormData({...rewardFormData, description: e.target.value})}
                            required
                         />
                    </div>

                    <div className="flex justify-end mt-4 gap-3">
                        <Button type="button" variant="ghost" onClick={handleCancelEdit}>Cancelar</Button>
                        <Button type="submit">
                            <Save className="w-4 h-4 mr-2" />
                            {editingRewardId ? 'Salvar Alterações' : 'Criar Prêmio'}
                        </Button>
                    </div>
                </form>

                {/* Live Preview Card */}
                <div className="w-full lg:w-1/3 flex flex-col">
                    <span className="text-xs font-bold text-gray-400 uppercase mb-2 tracking-wider flex items-center gap-1">
                        <ImageIcon className="w-3 h-3" /> Preview
                    </span>
                    <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden flex flex-col h-full opacity-90 hover:opacity-100 transition-opacity">
                        <div className="relative h-40 overflow-hidden bg-gray-100">
                             {rewardFormData.imageUrl ? (
                                <img 
                                    src={rewardFormData.imageUrl} 
                                    className="w-full h-full object-cover" 
                                    alt="Preview"
                                    onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/300x200?text=Sem+Imagem')}
                                />
                             ) : (
                                 <div className="flex items-center justify-center h-full text-gray-300">
                                     <ImageIcon className="w-12 h-12" />
                                 </div>
                             )}
                            <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded font-bold">
                                {rewardFormData.cost || 0} pts
                            </div>
                        </div>
                        <div className="p-4 flex flex-col flex-1">
                            <h4 className="font-bold text-gray-900 line-clamp-1">{rewardFormData.title || 'Título do Prêmio'}</h4>
                            <p className="text-sm text-gray-500 mt-1 line-clamp-3">{rewardFormData.description || 'Descrição do prêmio aparecerá aqui...'}</p>
                            <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                                <span className="text-xs text-gray-400">Exemplo de visualização</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {rewards.map(reward => (
                <div key={reward.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col group hover:shadow-md transition-shadow relative">
                        {/* Admin Actions Overlay */}
                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                            <button 
                                onClick={() => handleEditReward(reward)}
                                className="p-2 bg-white text-red-600 rounded-full shadow-sm hover:bg-red-50 border border-red-100"
                                title="Editar"
                            >
                                <Pencil className="w-4 h-4" />
                            </button>
                            <button 
                                onClick={() => handleDeleteReward(reward.id)}
                                className="p-2 bg-white text-red-600 rounded-full shadow-sm hover:bg-red-50 border border-red-100"
                                title="Excluir"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="relative h-40 overflow-hidden">
                            <img src={reward.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={reward.title} />
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                                <span className="text-white font-bold text-lg drop-shadow-sm">{reward.cost} pts</span>
                            </div>
                        </div>
                        <div className="p-4 flex flex-col flex-1">
                            <h4 className="font-bold text-gray-900">{reward.title}</h4>
                            <p className="text-sm text-gray-500 mt-1 line-clamp-2 mb-2">{reward.description}</p>
                        </div>
                </div>
            ))}
        </div>
      </div>
  );

  return (
    <div className="space-y-6 relative">
      <PlanSelectionModal 
        isOpen={actionModal.isOpen}
        title={actionModal.type === 'APPROVE_REFERRAL' ? `Aprovar Indicação de: ${actionModal.targetName}` : `Renovar Assinatura de: ${actionModal.targetName}`}
        onClose={() => setActionModal({...actionModal, isOpen: false})}
        onSelect={handlePlanSelection}
      />

      {/* Toast Notification */}
      {notification && (
          <div className={`fixed top-24 right-4 z-50 animate-in slide-in-from-right fade-in duration-300 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 border-l-4 ${
              notification.type === 'success' 
              ? 'bg-white border-green-500 text-gray-800' 
              : 'bg-white border-red-500 text-gray-800'
          }`}>
              {notification.type === 'success' ? <CheckCircle className="w-6 h-6 text-green-500" /> : <XCircle className="w-6 h-6 text-red-500" />}
              <span className="font-medium">{notification.message}</span>
          </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Painel Administrativo</h1>
          <p className="text-gray-500">Bem-vindo ao centro de controle do CineStream Pro.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4 bg-white p-2 pr-4 rounded-lg border shadow-sm">
             <div className="bg-red-50 p-2 rounded">
                <Settings className="w-5 h-5 text-red-600" />
             </div>
             
             {/* Config Info only, since logic is complex now */}
             <div className="flex flex-col text-xs text-gray-500 px-2">
                 <span className="font-bold text-gray-700">Regra de Pontuação:</span>
                 <span>1 Ponto = R$ 1,00 de Lucro</span>
             </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8 overflow-x-auto" aria-label="Tabs">
            {[
                { id: 'overview', name: 'Visão Geral', icon: LayoutDashboard },
                { id: 'referrals', name: 'Indicações', icon: List },
                { id: 'users', name: 'Usuários', icon: UserCheck },
                { id: 'redemptions', name: 'Resgates', icon: PackageCheck },
                { id: 'rewards', name: 'Recompensas', icon: Gift },
            ].map((tab) => {
                const Icon = tab.icon;
                return (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as TabType)}
                        className={`
                            whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors
                            ${activeTab === tab.id
                                ? 'border-red-600 text-red-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }
                        `}
                    >
                        <Icon className="w-4 h-4" />
                        {tab.name}
                        {tab.id === 'referrals' && pendingReferrals.length > 0 && (
                             <span className="ml-1 bg-yellow-100 text-yellow-800 py-0.5 px-2 rounded-full text-xs hidden md:inline-block">
                                {pendingReferrals.length}
                             </span>
                        )}
                        {tab.id === 'redemptions' && pendingRedemptions.length > 0 && (
                             <span className="ml-1 bg-purple-100 text-purple-800 py-0.5 px-2 rounded-full text-xs hidden md:inline-block">
                                {pendingRedemptions.length}
                             </span>
                        )}
                    </button>
                )
            })}
        </nav>
      </div>

      {/* Content Area */}
      <div className="min-h-[400px]">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'referrals' && renderReferrals()}
          {activeTab === 'users' && renderUsers()}
          {activeTab === 'rewards' && renderRewards()}
          {activeTab === 'redemptions' && renderRedemptions()}
      </div>
    </div>
  );
};

export default AdminDashboard;
