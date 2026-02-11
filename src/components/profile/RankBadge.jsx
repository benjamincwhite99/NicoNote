import React from 'react';
import { Award } from 'lucide-react';

const getRankInfo = (logCount) => {
  if (logCount >= 200) {
    return {
      rank: 'Gold',
      color: 'from-yellow-400 to-amber-500',
      textColor: 'text-yellow-400',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/30',
      emoji: '🥇'
    };
  } else if (logCount >= 20) {
    return {
      rank: 'Silver',
      color: 'from-slate-300 to-slate-400',
      textColor: 'text-slate-300',
      bgColor: 'bg-slate-400/10',
      borderColor: 'border-slate-400/30',
      emoji: '🥈'
    };
  } else {
    return {
      rank: 'Bronze',
      color: 'from-orange-600 to-orange-700',
      textColor: 'text-orange-400',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/30',
      emoji: '🥉'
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
            {logCount >= 200 ? 'Master' : logCount >= 20 ? `${200 - logCount} to Gold` : `${20 - logCount} to Silver`}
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