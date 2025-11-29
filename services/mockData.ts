
import { User, UserRole, Reward, Referral, ReferralStatus, Redemption, SystemConfig } from '../types';

export const SCORING_RULES = {
  FIXED_REFERRAL_BONUS: 25, // Mantido: Alto incentivo para trazer novos clientes
  
  // Pontos por Renovação/Assinatura (Rebalanceados para sustentabilidade)
  // Custo do Prêmio de 1 Mês = 35 Pontos
  PLAN_1_MONTH: 10,         // Antes 25. Agora precisa de 3.5 renovações para ganhar 1 mês.
  PLAN_3_MONTHS: 30,        // Antes 69. Quase 1 mês grátis imediato.
  PLAN_6_MONTHS: 65,        // Antes 120. Garante quase 2 meses grátis (custo 35x2=70).
  PLAN_12_MONTHS: 140,      // Antes 180. Garante o prêmio de 3 meses (custo 99) com sobra.
  DEVICE_PURCHASE: 50,      // Ajustado.
};

export const INITIAL_USERS: User[] = [
  {
    id: 'admin-1',
    name: 'Administrador Master',
    email: 'admin@manus.ai',
    whatsapp: '11999999999',
    city: 'São Paulo',
    role: UserRole.ADMIN,
    points: 0,
    joinedDate: '2024-01-01T00:00:00Z',
  },
  {
    id: 'client-1',
    name: 'João Silva',
    email: 'joao@email.com',
    whatsapp: '11988888888',
    city: 'Rio de Janeiro',
    role: UserRole.CLIENT,
    referralCode: 'JOAO2025',
    points: 40, // Ajustado para refletir nova realidade
    joinedDate: '2025-02-15T10:00:00Z',
  },
  {
    id: 'client-2',
    name: 'Maria Oliveira',
    email: 'maria@email.com',
    whatsapp: '21977777777',
    city: 'Curitiba',
    role: UserRole.CLIENT,
    referralCode: 'MARIAOFF',
    points: 10,
    joinedDate: '2025-03-10T14:30:00Z',
  },
];

export const INITIAL_REWARDS: Reward[] = [
  {
    id: 'rew-1',
    title: '1 Mês Grátis',
    description: 'Acesso completo ao serviço por 1 mês.',
    cost: 35,
    imageUrl: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  },
  {
    id: 'rew-2',
    title: '3 Meses Grátis',
    description: 'Um trimestre inteiro de acesso liberado.',
    cost: 99,
    imageUrl: 'https://images.unsplash.com/photo-1633113088947-0139b1285c5b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  },
  {
    id: 'rew-3',
    title: '6 Meses Grátis',
    description: 'Semestralidade garantida com super desconto em pontos.',
    cost: 180,
    imageUrl: 'https://images.unsplash.com/photo-1565514020176-db715eb70445?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  },
  {
    id: 'rew-4',
    title: '12 Meses Grátis',
    description: 'Um ano de tranquilidade. O melhor custo-benefício.',
    cost: 300,
    imageUrl: 'https://images.unsplash.com/photo-1496171367470-9ed9a91ea931?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  },
  {
    id: 'rew-5',
    title: 'Aparelho TV Box',
    description: 'Receptor de alta performance 4K.',
    cost: 600,
    imageUrl: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  },
];

export const INITIAL_REFERRALS: Referral[] = [
  {
    id: 'ref-1',
    referrerId: 'client-1',
    refereeName: 'Carlos Souza',
    refereeEmail: 'carlos@new.com',
    status: ReferralStatus.APPROVED,
    date: '2023-10-26T10:00:00Z',
  },
  {
    id: 'ref-2',
    referrerId: 'client-1',
    refereeName: 'Ana Clara',
    refereeEmail: 'ana@new.com',
    status: ReferralStatus.PENDING,
    date: '2023-11-20T14:30:00Z',
  },
];

export const INITIAL_REDEMPTIONS: Redemption[] = [];

// Legacy config mostly, keeping for type compatibility but logic has moved to constants
export const INITIAL_CONFIG: SystemConfig = {
  pointsPerReferral: 25, 
  pointsPerRenewal: 10,
};
