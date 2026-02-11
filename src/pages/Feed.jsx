import React, { useState, useEffect, useRef, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import BottomNav from '@/components/BottomNav';
import UsernameSetup from '@/components/UsernameSetup';
import SnusLogCard from '@/components/feed/SnusLogCard';
import { Loader2, Sparkles, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Feed() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Pull to refresh state
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const touchStartY = useRef(0);
  const containerRef = useRef(null);
  const PULL_THRESHOLD = 80;

  const handleTouchStart = useCallback((e) => {
    if (containerRef.current?.scrollTop === 0) {
      touchStartY.current = e.touches[0].clientY;
    }
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (containerRef.current?.scrollTop === 0 && !isRefreshing) {
      const currentY = e.touches[0].clientY;
      const diff = currentY - touchStartY.current;
      if (diff > 0) {
        setPullDistance(Math.min(diff * 0.5, 120));
      }
    }
  }, [isRefreshing]);

  const handleTouchEnd = useCallback(async () => {
    if (pullDistance >= PULL_THRESHOLD && !isRefreshing) {
      setIsRefreshing(true);
      setPullDistance(PULL_THRESHOLD);
      
      await queryClient.invalidateQueries(['feed-logs']);
      await queryClient.invalidateQueries(['friendships']);
      await queryClient.invalidateQueries(['profiles']);
      
      setTimeout(() => {
        setIsRefreshing(false);
        setPullDistance(0);
      }, 500);
    } else {
      setPullDistance(0);
    }
  }, [pullDistance, isRefreshing, queryClient]);

  useEffect(() => {
    const init = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      
      const profiles = await base44.entities.UserProfile.filter({ user_id: currentUser.id });
      if (profiles.length > 0) {
        setUserProfile(profiles[0]);
      }
      setLoading(false);
    };
    init();
  }, []);

  // Get accepted friendships
  const { data: friendships = [] } = useQuery({
    queryKey: ['friendships', userProfile?.user_id],
    queryFn: async () => {
      if (!userProfile) return [];
      const sent = await base44.entities.FriendRequest.filter({ from_user_id: userProfile.user_id, status: 'accepted' });
      const received = await base44.entities.FriendRequest.filter({ to_user_id: userProfile.user_id, status: 'accepted' });
      return [...sent, ...received];
    },
    enabled: !!userProfile
  });

  // Get friend user IDs
  const friendUserIds = friendships.map(f => 
    f.from_user_id === userProfile?.user_id ? f.to_user_id : f.from_user_id
  );

  // Get all relevant profiles
  const { data: profiles = [] } = useQuery({
    queryKey: ['profiles', friendUserIds],
    queryFn: () => base44.entities.UserProfile.list(),
    enabled: !!userProfile
  });

  const profileMap = profiles.reduce((acc, p) => {
    acc[p.user_id] = p;
    return acc;
  }, {});

  // Get logs from user and friends
  const { data: logs = [], isLoading: logsLoading } = useQuery({
    queryKey: ['feed-logs', userProfile?.user_id, friendUserIds],
    queryFn: async () => {
      if (!userProfile) return [];
      const allLogs = await base44.entities.SnusLog.list('-created_date', 50);
      return allLogs.filter(log => 
        log.user_id === userProfile.user_id || friendUserIds.includes(log.user_id)
      );
    },
    enabled: !!userProfile
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  if (!userProfile) {
    return <UsernameSetup user={user} onComplete={setUserProfile} />;
  }

  return (
    <div 
      ref={containerRef}
      className="min-h-screen bg-zinc-950 pb-20 overflow-auto"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-lg border-b border-zinc-800/50 px-4 py-4" style={{ paddingTop: `calc(env(safe-area-inset-top) + 1rem)` }}>
        <div className="max-w-lg mx-auto flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white">SnusBuddy</h1>
        </div>
      </header>

      {/* Pull to refresh indicator */}
      <div 
        className="flex justify-center items-center overflow-hidden transition-all duration-200"
        style={{ height: pullDistance }}
      >
        <RefreshCw 
          className={`w-6 h-6 text-emerald-400 transition-transform ${isRefreshing ? 'animate-spin' : ''}`}
          style={{ transform: `rotate(${pullDistance * 2}deg)` }}
        />
      </div>

      <main className="max-w-lg mx-auto px-4 py-4">
        {logsLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
          </div>
        ) : logs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-zinc-600" />
            </div>
            <p className="text-zinc-400 mb-2">No logs yet</p>
            <p className="text-zinc-500 text-sm">Start logging your snus or add friends!</p>
          </motion.div>
        ) : (
          <AnimatePresence>
            <div className="space-y-3">
              {logs.map((log) => {
                const logProfile = profileMap[log.user_id];
                const isOwn = log.user_id === userProfile.user_id;
                const showLocation = isOwn || logProfile?.show_location_to_friends;
                
                return (
                  <SnusLogCard
                    key={log.id}
                    log={log}
                    profile={logProfile}
                    showLocation={showLocation}
                    isOwn={isOwn}
                  />
                );
              })}
            </div>
          </AnimatePresence>
        )}
      </main>

      <BottomNav currentPage="Feed" />
    </div>
  );
}