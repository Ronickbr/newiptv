
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Reward, Referral, Redemption, SystemConfig, UserRole, ReferralStatus, Renewal } from '../types';
import { INITIAL_USERS, INITIAL_REWARDS, INITIAL_REFERRALS, INITIAL_REDEMPTIONS, INITIAL_CONFIG } from './mockData';

export interface RegistrationData {
  name: string;
  email: string;
  whatsapp: string;
  city: string;
  referralCodeUsed?: string;
}

interface AppContextType {
  currentUser: User | null;
  users: User[];
  rewards: Reward[];
  referrals: Referral[];
  redemptions: Redemption[];
  renewals: Renewal[];
  config: SystemConfig;
  login: (email: string, role: UserRole) => boolean;
  registerUser: (data: RegistrationData) => { success: boolean; message: string; user?: User };
  logout: () => void;
  registerNewReferral: (code: string, name: string, email: string) => { success: boolean; message: string };
  updateReferralStatus: (referralId: string, status: ReferralStatus, pointsAwarded?: number) => void;
  redeemReward: (userId: string, rewardId: string) => void;
  processRedemption: (redemptionId: string) => void;
  addReward: (reward: Omit<Reward, 'id'>) => void;
  updateReward: (id: string, reward: Partial<Reward>) => void;
  deleteReward: (id: string) => void;
  updateConfig: (newConfig: Partial<SystemConfig>) => void;
  updateUserPoints: (userId: string, pointsDelta: number) => void;
  registerRenewal: (userId: string, points: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [rewards, setRewards] = useState<Reward[]>(INITIAL_REWARDS);
  const [referrals, setReferrals] = useState<Referral[]>(INITIAL_REFERRALS);
  const [redemptions, setRedemptions] = useState<Redemption[]>(INITIAL_REDEMPTIONS);
  const [renewals, setRenewals] = useState<Renewal[]>([]);
  const [config, setConfig] = useState<SystemConfig>(INITIAL_CONFIG);

  // Persistence Simulation (simplified)
  useEffect(() => {
    // In a real app, load from LocalStorage here
  }, []);

  const login = (email: string, role: UserRole) => {
    const user = users.find((u) => u.email === email && u.role === role);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const registerUser = (data: RegistrationData) => {
    if (users.some(u => u.email === data.email)) {
      return { success: false, message: 'Este email já está cadastrado.' };
    }

    // Generate a simple referral code: FIRSTNAME + 3 random digits
    const firstName = data.name.split(' ')[0].toUpperCase().replace(/[^A-Z]/g, '');
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const newReferralCode = `${firstName}${randomSuffix}`;

    const newUser: User = {
      id: `user-${Date.now()}`,
      name: data.name,
      email: data.email,
      whatsapp: data.whatsapp,
      city: data.city,
      role: UserRole.CLIENT,
      referralCode: newReferralCode,
      points: 0,
      joinedDate: new Date().toISOString()
    };

    // If a referral code was used, link it
    if (data.referralCodeUsed) {
      const referrer = users.find(u => u.referralCode === data.referralCodeUsed!.toUpperCase());
      if (referrer) {
        const newReferral: Referral = {
          id: `ref-${Date.now()}`,
          referrerId: referrer.id,
          refereeName: data.name,
          refereeEmail: data.email,
          status: ReferralStatus.PENDING,
          date: new Date().toISOString()
        };
        setReferrals(prev => [newReferral, ...prev]);
      }
    }

    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser); // Auto login
    return { success: true, message: 'Cadastro realizado com sucesso!', user: newUser };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const registerNewReferral = (code: string, name: string, email: string) => {
    const referrer = users.find((u) => u.referralCode === code);
    if (!referrer) {
      return { success: false, message: 'Código de indicação inválido.' };
    }

    const newReferral: Referral = {
      id: `ref-${Date.now()}`,
      referrerId: referrer.id,
      refereeName: name,
      refereeEmail: email,
      status: ReferralStatus.PENDING,
      date: new Date().toISOString(),
    };

    setReferrals((prev) => [newReferral, ...prev]);
    return { success: true, message: 'Cadastro realizado! Sua indicação está pendente de aprovação.' };
  };

  const updateReferralStatus = (referralId: string, status: ReferralStatus, pointsAwarded: number = 0) => {
    setReferrals((prev) =>
      prev.map((r) => (r.id === referralId ? { ...r, status } : r))
    );

    // If approved, add points to referrer
    if (status === ReferralStatus.APPROVED && pointsAwarded > 0) {
      const referral = referrals.find((r) => r.id === referralId);
      if (referral) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === referral.referrerId
              ? { ...u, points: u.points + pointsAwarded }
              : u
          )
        );
        // Also update current user if needed
        if (currentUser && currentUser.id === referral.referrerId) {
            setCurrentUser(prev => prev ? {...prev, points: prev.points + pointsAwarded} : null);
        }
      }
    }
  };

  const redeemReward = (userId: string, rewardId: string) => {
    const user = users.find((u) => u.id === userId);
    const reward = rewards.find((r) => r.id === rewardId);

    if (user && reward) {
      if (user.points >= reward.cost) {
        // Deduct points
        const updatedUser = { ...user, points: user.points - reward.cost };
        setUsers((prev) => prev.map((u) => (u.id === userId ? updatedUser : u)));
        if (currentUser?.id === userId) {
            setCurrentUser(updatedUser);
        }

        // Add redemption record
        const newRedemption: Redemption = {
          id: `red-${Date.now()}`,
          userId: userId,
          rewardId: reward.id,
          rewardTitle: reward.title,
          cost: reward.cost,
          date: new Date().toISOString(),
          status: 'PENDING',
        };
        setRedemptions((prev) => [newRedemption, ...prev]);
      }
    }
  };

  const processRedemption = (redemptionId: string) => {
    setRedemptions(prev => prev.map(r => r.id === redemptionId ? { ...r, status: 'PROCESSED' } : r));
  };

  const updateUserPoints = (userId: string, pointsDelta: number) => {
    setUsers(prev => prev.map(u => {
        if (u.id === userId) {
            const newPoints = Math.max(0, u.points + pointsDelta);
            return { ...u, points: newPoints };
        }
        return u;
    }));
  };

  const registerRenewal = (userId: string, points: number) => {
    // Add renewal record
    const newRenewal: Renewal = {
        id: `ren-${Date.now()}`,
        userId,
        date: new Date().toISOString(),
        pointsEarned: points
    };
    setRenewals(prev => [...prev, newRenewal]);

    // Update User Points
    setUsers(prev => prev.map(u => {
        if (u.id === userId) {
            return { ...u, points: u.points + points };
        }
        return u;
    }));

    // Update Current User if active
    if (currentUser?.id === userId) {
        setCurrentUser(prev => prev ? {...prev, points: prev.points + points} : null);
    }
  };

  const addReward = (rewardData: Omit<Reward, 'id'>) => {
    const newReward: Reward = {
      ...rewardData,
      id: `rew-${Date.now()}`,
    };
    setRewards(prev => [...prev, newReward]);
  };

  const updateReward = (id: string, updatedData: Partial<Reward>) => {
    setRewards(prev => prev.map(r => r.id === id ? { ...r, ...updatedData } : r));
  };

  const deleteReward = (id: string) => {
    setRewards(prev => prev.filter(r => r.id !== id));
  };

  const updateConfig = (newConfig: Partial<SystemConfig>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        rewards,
        referrals,
        redemptions,
        renewals,
        config,
        login,
        registerUser,
        logout,
        registerNewReferral,
        updateReferralStatus,
        redeemReward,
        processRedemption,
        addReward,
        updateReward,
        deleteReward,
        updateConfig,
        updateUserPoints,
        registerRenewal
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
