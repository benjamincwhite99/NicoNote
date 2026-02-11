import React from 'react';
import { Award } from 'lucide-react';

const getRankInfo = (logCount) => {
  if (logCount >= 1000) {
    return {
      rank: 'Grandmaster',
      color: 'from-purple-500 to-pink-500',
      textColor: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/30',
      emoji: '👑',
      nextMilestone: null
    };
  } else if (logCount >= 800) {
    return {
      rank: 'Diamond',
      color: 'from-cyan-400 to-blue-500',
      textColor: 'text-cyan-400',
      bgColor: 'bg-cyan-500/10',
      borderColor: 'border-cyan-500/30',
      emoji: '💎',
      nextMilestone: { tier: 'Grandmaster', count: 1000 - logCount }
    };
  } else if (logCount >= 400) {
    return {
      rank: 'Platinum',
      color: 'from-indigo-400 to-purple-500',
      textColor: 'text-indigo-400',
      bgColor: 'bg-indigo-500/10',
      borderColor: 'border-indigo-500/30',
      emoji: '💠',
      nextMilestone: { tier: 'Diamond', count: 800 - logCount }
    };
  } else if (logCount >= 200) {
    return {
      rank: 'Gold',
      color: 'from-yellow-400 to-amber-500',
      textColor: 'text-yellow-400',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/30',
      emoji: '🥇',
      nextMilestone: { tier: 'Platinum', count: 400 - logCount }
    };
  } else if (logCount >= 20) {
    return {
      rank: 'Silver',
      color: 'from-slate-300 to-slate-400',
      textColor: 'text-slate-300',
      bgColor: 'bg-slate-400/10',
      borderColor: 'border-slate-400/30',
      emoji: '🥈',
      nextMilestone: { tier: 'Gold', count: 200 - logCount }
    };
  } else {
    return {
      rank: 'Bronze',
      color: 'from-orange-600 to-orange-700',
      textColor: 'text-orange-400',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/30',
      emoji: '🥉',
      nextMilestone: { tier: 'Silver', count: 20 - logCount }
    };
  }
};

export default function RankBadge({ logCount, size = 'default' }) {
  const rankInfo = getRankInfo(logCount);
  
  if (size === 'large') {
    return (
      <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${rankInfo.bgColor} border ${rankInfo.borderColor}`}>
        <span className="text-2xl">{rankInfo.emoji}</span>
        <div>
          <p className={`font-bold ${rankInfo.textColor}`}>{rankInfo.rank} Tier</p>
          <p className="text-xs text-zinc-500">
            {rankInfo.nextMilestone ? `${rankInfo.nextMilestone.count} to ${rankInfo.nextMilestone.tier}` : 'Maximum Rank'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full ${rankInfo.bgColor} border ${rankInfo.borderColor}`}>
      <span className="text-sm">{rankInfo.emoji}</span>
      <span className={`text-xs font-semibold ${rankInfo.textColor}`}>{rankInfo.rank}</span>
    </div>
  );
}