import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import BottomNav from '@/components/BottomNav';
import FriendRequestCard from '@/components/friends/FriendRequestCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Search, UserPlus, Users, UserCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

export default function Friends() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchUsername, setSearchUsername] = useState('');
  const [searching, setSearching] = useState(false);
  const [sending, setSending] = useState(false);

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

  // Get pending requests TO this user
  const { data: pendingRequests = [], refetch: refetchRequests } = useQuery({
    queryKey: ['pending-requests', userProfile?.user_id],
    queryFn: () => base44.entities.FriendRequest.filter({ 
      to_user_id: userProfile.user_id, 
      status: 'pending' 
    }),
    enabled: !!userProfile
  });

  // Get accepted friendships
  const { data: friendships = [] } = useQuery({
    queryKey: ['friendships', userProfile?.user_id],
    queryFn: async () => {
      const sent = await base44.entities.FriendRequest.filter({ from_user_id: userProfile.user_id, status: 'accepted' });
      const received = await base44.entities.FriendRequest.filter({ to_user_id: userProfile.user_id, status: 'accepted' });
      return [...sent, ...received];
    },
    enabled: !!userProfile
  });

  // Get friend profiles
  const friendUserIds = friendships.map(f => 
    f.from_user_id === userProfile?.user_id ? f.to_user_id : f.from_user_id
  );

  const { data: friendProfiles = [] } = useQuery({
    queryKey: ['friend-profiles', friendUserIds],
    queryFn: async () => {
      if (friendUserIds.length === 0) return [];
      const allProfiles = await base44.entities.UserProfile.list();
      return allProfiles.filter(p => friendUserIds.includes(p.user_id));
    },
    enabled: friendUserIds.length > 0
  });

  const handleSendRequest = async () => {
    if (!searchUsername.trim()) return;
    
    setSending(true);
    const username = searchUsername.toLowerCase().trim();

    if (username === userProfile.username) {
      toast.error("You can't add yourself!");
      setSending(false);
      return;
    }

    // Find user by username
    const targetProfiles = await base44.entities.UserProfile.filter({ username });
    if (targetProfiles.length === 0) {
      toast.error('User not found');
      setSending(false);
      return;
    }

    const targetProfile = targetProfiles[0];

    // Check if already friends or pending
    const existingRequests = await base44.entities.FriendRequest.filter({ 
      from_user_id: userProfile.user_id, 
      to_user_id: targetProfile.user_id 
    });
    const reverseRequests = await base44.entities.FriendRequest.filter({ 
      from_user_id: targetProfile.user_id, 
      to_user_id: userProfile.user_id 
    });

    if ([...existingRequests, ...reverseRequests].some(r => r.status === 'accepted')) {
      toast.error('Already friends!');
      setSending(false);
      return;
    }

    if (existingRequests.some(r => r.status === 'pending')) {
      toast.error('Request already pending');
      setSending(false);
      return;
    }

    await base44.entities.FriendRequest.create({
      from_user_id: userProfile.user_id,
      from_username: userProfile.username,
      to_user_id: targetProfile.user_id,
      to_username: targetProfile.username,
      status: 'pending'
    });

    toast.success('Friend request sent!');
    setSearchUsername('');
    setSending(false);
  };

  const handleRequestUpdate = () => {
    refetchRequests();
    queryClient.invalidateQueries(['friendships']);
    queryClient.invalidateQueries(['friend-profiles']);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 pb-24">
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-lg border-b border-zinc-800/50 px-4 py-4" style={{ paddingTop: `calc(env(safe-area-inset-top) + 1rem)` }}>
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl font-bold text-white">Friends</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Add Friend */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <UserPlus className="w-5 h-5 text-emerald-400" />
            <h2 className="text-white font-semibold">Add Friend</h2>
          </div>
          <div className="flex gap-2">
            <Input
              value={searchUsername}
              onChange={(e) => setSearchUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
              placeholder="Enter username"
              className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 h-10 rounded-xl flex-1"
              onKeyDown={(e) => e.key === 'Enter' && handleSendRequest()}
            />
            <Button
              onClick={handleSendRequest}
              disabled={sending || !searchUsername.trim()}
              className="h-10 px-4 bg-emerald-500 hover:bg-emerald-600 rounded-xl select-none"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            </Button>
          </div>
        </motion.div>

        {/* Pending Requests */}
        {pendingRequests.length > 0 && (
          <div>
            <h2 className="text-white font-semibold mb-3 flex items-center gap-2">
              <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
              Friend Requests ({pendingRequests.length})
            </h2>
            <div className="space-y-2">
              <AnimatePresence>
                {pendingRequests.map(request => (
                  <FriendRequestCard
                    key={request.id}
                    request={request}
                    onUpdate={handleRequestUpdate}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Friends List */}
        <div>
          <h2 className="text-white font-semibold mb-3 flex items-center gap-2">
            <Users className="w-5 h-5 text-zinc-400" />
            Your Friends ({friendProfiles.length})
          </h2>
          {friendProfiles.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-zinc-600" />
              </div>
              <p className="text-zinc-500 text-sm">No friends yet</p>
              <p className="text-zinc-600 text-xs">Add friends by their username</p>
            </div>
          ) : (
            <div className="space-y-2">
              {friendProfiles.map(friend => (
                <motion.div
                  key={friend.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-3 bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-3"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border border-emerald-500/30 flex items-center justify-center text-sm font-bold text-emerald-400">
                    {friend.username?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-medium text-sm">@{friend.username}</p>
                    <p className="text-zinc-500 text-xs">{friend.total_logs || 0} logs</p>
                  </div>
                  <UserCheck className="w-5 h-5 text-emerald-400" />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>

      <BottomNav currentPage="Friends" />
    </div>
  );
}