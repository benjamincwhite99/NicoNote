import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import BottomNav from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Loader2, MapPin, LogOut, Sparkles, Hash, Calendar, Trash2, AlertTriangle, BarChart3 } from 'lucide-react';
import RankBadge from '@/components/profile/RankBadge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { motion } from 'framer-motion';
import moment from 'moment';
import { toast } from 'sonner';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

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

  // Get user's logs count
  const { data: logs = [] } = useQuery({
    queryKey: ['user-logs', userProfile?.user_id],
    queryFn: () => base44.entities.SnusLog.filter({ user_id: userProfile.user_id }),
    enabled: !!userProfile
  });

  // Get friends count
  const { data: friendCount = 0 } = useQuery({
    queryKey: ['friend-count', userProfile?.user_id],
    queryFn: async () => {
      const sent = await base44.entities.FriendRequest.filter({ from_user_id: userProfile.user_id, status: 'accepted' });
      const received = await base44.entities.FriendRequest.filter({ to_user_id: userProfile.user_id, status: 'accepted' });
      return sent.length + received.length;
    },
    enabled: !!userProfile
  });

  const handleLocationToggle = async (checked) => {
    setUpdating(true);
    await base44.entities.UserProfile.update(userProfile.id, {
      show_location_to_friends: checked
    });
    setUserProfile({ ...userProfile, show_location_to_friends: checked });
    toast.success(checked ? 'Location visible to friends' : 'Location hidden from friends');
    setUpdating(false);
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    
    // Delete all user's snus logs
    const userLogs = await base44.entities.SnusLog.filter({ user_id: user.id });
    for (const log of userLogs) {
      await base44.entities.SnusLog.delete(log.id);
    }
    
    // Delete all friend requests involving user
    const sentRequests = await base44.entities.FriendRequest.filter({ from_user_id: user.id });
    const receivedRequests = await base44.entities.FriendRequest.filter({ to_user_id: user.id });
    for (const req of [...sentRequests, ...receivedRequests]) {
      await base44.entities.FriendRequest.delete(req.id);
    }
    
    // Delete user profile
    if (userProfile) {
      await base44.entities.UserProfile.delete(userProfile.id);
    }
    
    toast.success('Account deleted');
    base44.auth.logout();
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
          <h1 className="text-xl font-bold text-white">Profile</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-zinc-900 to-zinc-900/50 border border-zinc-800/50 rounded-2xl p-6 text-center"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/20">
            <span className="text-3xl font-bold text-white">
              {userProfile?.username?.charAt(0).toUpperCase()}
            </span>
          </div>
          <h2 className="text-xl font-bold text-white mb-1">@{userProfile?.username}</h2>
          <p className="text-zinc-500 text-sm">{user?.email}</p>

          <div className="flex justify-center mt-4">
            <RankBadge logCount={logs.length} size="large" />
          </div>

          <div className="flex justify-center gap-8 mt-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{logs.length}</p>
              <p className="text-zinc-500 text-xs">Logs</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{friendCount}</p>
              <p className="text-zinc-500 text-xs">Friends</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 mt-4 text-zinc-500 text-xs">
            <Calendar className="w-3.5 h-3.5" />
            Joined {moment(userProfile?.created_date).format('MMM YYYY')}
          </div>
        </motion.div>

        {/* Settings */}
        <div className="space-y-3">
          <h3 className="text-zinc-400 text-sm font-medium px-1">Privacy Settings</h3>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-white font-medium text-sm">Show Location to Friends</p>
                  <p className="text-zinc-500 text-xs">Friends can see which city you're in</p>
                </div>
              </div>
              <Switch
                checked={userProfile?.show_location_to_friends ?? true}
                onCheckedChange={handleLocationToggle}
                disabled={updating}
              />
            </div>
          </motion.div>
        </div>

        {/* View Statistics */}
        {logs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Link to={createPageUrl('Statistics')}>
              <div className="bg-gradient-to-r from-emerald-500/10 to-teal-600/10 border border-emerald-500/20 rounded-xl p-4 hover:border-emerald-500/40 transition-all">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">View Statistics</p>
                      <p className="text-zinc-400 text-xs">Charts and insights</p>
                    </div>
                  </div>
                  <div className="text-emerald-400">→</div>
                </div>
              </div>
            </Link>
          </motion.div>
        )}

        {/* Stats */}
        {logs.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-zinc-400 text-sm font-medium px-1">Quick Stats</h3>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-2 gap-3"
            >
              {(() => {
                const brands = [...new Set(logs.map(l => l.brand))];
                const avgStrength = logs.filter(l => l.strength_mg).reduce((a, b) => a + b.strength_mg, 0) / logs.filter(l => l.strength_mg).length;
                return (
                  <>
                    <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-4 text-center">
                      <Hash className="w-5 h-5 text-amber-400 mx-auto mb-2" />
                      <p className="text-xl font-bold text-white">{brands.length}</p>
                      <p className="text-zinc-500 text-xs">Brands Tried</p>
                    </div>
                    <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-4 text-center">
                      <Sparkles className="w-5 h-5 text-purple-400 mx-auto mb-2" />
                      <p className="text-xl font-bold text-white">{avgStrength ? avgStrength.toFixed(0) : '-'}</p>
                      <p className="text-zinc-500 text-xs">Avg Strength (mg)</p>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </div>
        )}

        {/* Logout */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Button
            onClick={handleLogout}
            variant="ghost"
            className="w-full h-12 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl select-none"
          >
            <LogOut className="w-5 h-5 mr-2" />
            Sign Out
          </Button>
        </motion.div>

        {/* Delete Account */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="pt-4 border-t border-zinc-800/50"
        >
          <h3 className="text-zinc-500 text-sm font-medium px-1 mb-3">Danger Zone</h3>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                className="w-full h-12 text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl border border-red-500/20 select-none"
              >
                <Trash2 className="w-5 h-5 mr-2" />
                Delete Account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-zinc-900 border-zinc-800">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-white flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  Delete Account?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-zinc-400">
                  This will permanently delete your account, all your snus logs, and remove you from all friend lists. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700 hover:text-white select-none">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="bg-red-600 hover:bg-red-700 text-white select-none"
                >
                  {deleting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Delete Everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </motion.div>
      </main>

      <BottomNav currentPage="Profile" />
    </div>
  );
}