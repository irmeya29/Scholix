
import { BookCopy, BrainCircuit, Flame, GraduationCap, Mountain, Sparkles, Star, Trophy } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface UserStats {
    score?: number;
    xp?: number;
    quizzesCompleted?: number;
}

export interface Badge {
  name: string;
  description: string;
  Icon: LucideIcon;
  color: string;
  isUnlocked: (stats?: UserStats | null) => boolean;
}

export const allBadges: Badge[] = [
    {
        name: 'Premier Quiz',
        description: 'Terminez votre premier quiz.',
        Icon: Star,
        color: 'text-yellow-500',
        isUnlocked: (stats) => (stats?.quizzesCompleted ?? 0) >= 1,
    },
    {
        name: 'Novice',
        description: 'Terminez 5 quiz.',
        Icon: GraduationCap,
        color: 'text-green-500',
        isUnlocked: (stats) => (stats?.quizzesCompleted ?? 0) >= 5,
    },
    {
        name: 'Sérieux',
        description: 'Terminez 10 quiz.',
        Icon: BookCopy,
        color: 'text-blue-500',
        isUnlocked: (stats) => (stats?.quizzesCompleted ?? 0) >= 10,
    },
    {
        name: 'Sur une lancée',
        description: 'Atteignez 500 XP.',
        Icon: Flame,
        color: 'text-orange-500',
        isUnlocked: (stats) => (stats?.xp ?? 0) >= 500,
    },
    {
        name: 'Apprenti Sage',
        description: 'Atteignez 1000 XP.',
        Icon: Sparkles,
        color: 'text-purple-500',
        isUnlocked: (stats) => (stats?.xp ?? 0) >= 1000,
    },
    {
        name: 'Maître du Savoir',
        description: 'Atteignez 5000 XP.',
        Icon: BrainCircuit,
        color: 'text-pink-500',
        isUnlocked: (stats) => (stats?.xp ?? 0) >= 5000,
    },
    {
        name: 'Conquérant',
        description: 'Atteignez un score total de 1000 points.',
        Icon: Mountain,
        color: 'text-indigo-500',
        isUnlocked: (stats) => (stats?.score ?? 0) >= 1000,
    },
    {
        name: 'Légende Scholix',
        description: 'Atteignez 10000 XP.',
        Icon: Trophy,
        color: 'text-cyan-400',
        isUnlocked: (stats) => (stats?.xp ?? 0) >= 10000,
    }
];
