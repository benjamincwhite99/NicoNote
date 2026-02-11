import React from 'react';
import { MapPin, Zap, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import moment from 'moment';

const getFlavorEmoji = (flavor) => {
  if (!flavor) return '🍃';
  const flavorLower = flavor.toLowerCase();
  
  // Mint variations
  if (flavorLower.includes('peppermint')) return '🍬';
  if (flavorLower.includes('mint') || flavorLower.includes('menthol')) return '🍃';
  
  // Fruits
  if (flavorLower.includes('berry') || flavorLower.includes('berries')) return '🫐';
  if (flavorLower.includes('strawberry')) return '🍓';
  if (flavorLower.includes('raspberry')) return '🍇';
  if (flavorLower.includes('blueberry')) return '🫐';
  if (flavorLower.includes('cherry')) return '🍒';
  if (flavorLower.includes('apple')) return '🍏';
  if (flavorLower.includes('peach')) return '🍑';
  if (flavorLower.includes('citrus') || flavorLower.includes('lemon')) return '🍋';
  if (flavorLower.includes('lime')) return '🍋';
  if (flavorLower.includes('orange')) return '🍊';
  if (flavorLower.includes('grape')) return '🍇';
  if (flavorLower.includes('watermelon')) return '🍉';
  if (flavorLower.includes('mango')) return '🥭';
  if (flavorLower.includes('pineapple')) return '🍍';
  if (flavorLower.includes('banana')) return '🍌';
  
  // Other flavors
  if (flavorLower.includes('coffee') || flavorLower.includes('espresso')) return '☕';
  if (flavorLower.includes('cola') || flavorLower.includes('coke')) return '🥤';
  if (flavorLower.includes('vanilla')) return '🍦';
  if (flavorLower.includes('chocolate')) return '🍫';
  if (flavorLower.includes('caramel')) return '🍮';
  if (flavorLower.includes('cinnamon')) return '🌰';
  
  return '🍃'; // Default
};

export default function SnusLogCard({ log, profile, showLocation, isOwn }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800/50 rounded-2xl p-4 hover:border-zinc-700/50 transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${isOwn ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white' : 'bg-zinc-800 text-zinc-300'}`}>
            {profile?.username?.charAt(0).toUpperCase() || '?'}
          </div>
          <div>
            <p className="text-white font-medium text-sm">
              @{profile?.username || 'unknown'}
            </p>
            <div className="flex items-center gap-1 text-zinc-500 text-xs">
              <Clock className="w-3 h-3" />
              {moment(log.created_date).fromNow()}
            </div>
          </div>
        </div>
        {log.strength_mg && (
          <div className={`flex items-center gap-1 px-2 py-1 rounded-lg ${
            log.strength_mg >= 9 
              ? 'bg-red-500/10 text-red-400' 
              : log.strength_mg > 3 
              ? 'bg-amber-500/10 text-amber-400' 
              : 'bg-green-500/10 text-green-400'
          }`}>
            <Zap className="w-3 h-3" />
            <span className="text-xs font-semibold">{log.strength_mg}mg</span>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <p className="text-white text-lg font-medium">{log.brand}</p>
        
        {log.flavor && (
          <p className="text-zinc-400 text-sm">{getFlavorEmoji(log.flavor)} {log.flavor}</p>
        )}

        {showLocation && log.city && (
          <div className="flex items-center gap-1 text-zinc-500 text-sm pt-1">
            <MapPin className="w-3.5 h-3.5" />
            <span>{log.city}</span>
          </div>
        )}

        {log.notes && (
          <p className="text-zinc-400 text-sm italic pt-1">"{log.notes}"</p>
        )}
      </div>
    </motion.div>
  );
}