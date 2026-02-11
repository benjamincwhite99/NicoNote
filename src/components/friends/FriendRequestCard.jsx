import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Check, X, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FriendRequestCard({ request, onUpdate }) {
  const [loading, setLoading] = useState(null);

  const handleResponse = async (status) => {
    setLoading(status);
    await base44.entities.FriendRequest.update(request.id, { status });
    onUpdate();
    setLoading(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center justify-between bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-3"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-bold text-zinc-300">
          {request.from_username?.charAt(0).toUpperCase() || '?'}
        </div>
        <div>
          <p className="text-white font-medium text-sm">@{request.from_username}</p>
          <p className="text-zinc-500 text-xs">Wants to be friends</p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button
          size="icon"
          variant="ghost"
          onClick={() => handleResponse('accepted')}
          disabled={loading}
          className="h-9 w-9 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400"
        >
          {loading === 'accepted' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => handleResponse('declined')}
          disabled={loading}
          className="h-9 w-9 bg-red-500/10 hover:bg-red-500/20 text-red-400"
        >
          {loading === 'declined' ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
        </Button>
      </div>
    </motion.div>
  );
}