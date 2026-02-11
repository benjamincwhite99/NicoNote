import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function UsernameSetup({ user, onComplete }) {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || username.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }

    setLoading(true);
    setError('');

    // Check if username is taken
    const existing = await base44.entities.UserProfile.filter({ username: username.toLowerCase() });
    if (existing.length > 0) {
      setError('Username is already taken');
      setLoading(false);
      return;
    }

    // Create profile
    const profile = await base44.entities.UserProfile.create({
      user_id: user.id,
      username: username.toLowerCase(),
      show_location_to_friends: true,
      total_logs: 0
    });

    onComplete(profile);
    setLoading(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6"
    >
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/20">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Welcome to SnusBuddy</h1>
          <p className="text-zinc-400 text-sm">Choose a unique username to get started</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username" className="text-zinc-300">Username</Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
              placeholder="your_username"
              className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 h-12 rounded-xl"
              maxLength={20}
            />
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <p className="text-zinc-500 text-xs">Letters, numbers, and underscores only</p>
          </div>

          <Button
            type="submit"
            disabled={loading || !username.trim()}
            className="w-full h-12 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold rounded-xl"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Let's Go"}
          </Button>
        </form>
      </div>
    </motion.div>
  );
}