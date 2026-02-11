import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft, TrendingUp, Zap, PieChart, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import { BarChart, Bar, PieChart as RePieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import moment from 'moment';

export default function Statistics() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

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

  const { data: logs = [] } = useQuery({
    queryKey: ['user-logs', userProfile?.user_id],
    queryFn: () => base44.entities.SnusLog.filter({ user_id: userProfile.user_id }, '-created_date'),
    enabled: !!userProfile
  });

  // Top brands
  const topBrands = React.useMemo(() => {
    const brandCount = {};
    logs.forEach(log => {
      brandCount[log.brand] = (brandCount[log.brand] || 0) + 1;
    });
    return Object.entries(brandCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([brand, count]) => ({ brand, count }));
  }, [logs]);

  // Average strength over time
  const strengthOverTime = React.useMemo(() => {
    const byMonth = {};
    logs.filter(l => l.strength_mg).forEach(log => {
      const month = moment(log.created_date).format('MMM YY');
      if (!byMonth[month]) {
        byMonth[month] = { total: 0, count: 0 };
      }
      byMonth[month].total += log.strength_mg;
      byMonth[month].count += 1;
    });
    return Object.entries(byMonth)
      .map(([month, data]) => ({
        month,
        avgStrength: Math.round(data.total / data.count)
      }))
      .slice(-6);
  }, [logs]);

  // Flavor distribution
  const flavorDistribution = React.useMemo(() => {
    const flavorCount = {};
    logs.filter(l => l.flavor).forEach(log => {
      flavorCount[log.flavor] = (flavorCount[log.flavor] || 0) + 1;
    });
    return Object.entries(flavorCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([flavor, count]) => ({ flavor, count }));
  }, [logs]);

  // Consumption by day of week
  const byDayOfWeek = React.useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayCount = days.map(day => ({ day, count: 0 }));
    logs.forEach(log => {
      const dayIndex = moment(log.created_date).day();
      dayCount[dayIndex].count += 1;
    });
    return dayCount;
  }, [logs]);

  // Consumption by time of day
  const byTimeOfDay = React.useMemo(() => {
    const times = ['Morning', 'Afternoon', 'Evening', 'Night'];
    const timeCount = times.map(time => ({ time, count: 0 }));
    logs.forEach(log => {
      const hour = moment(log.created_date).hour();
      if (hour >= 6 && hour < 12) timeCount[0].count += 1;
      else if (hour >= 12 && hour < 17) timeCount[1].count += 1;
      else if (hour >= 17 && hour < 21) timeCount[2].count += 1;
      else timeCount[3].count += 1;
    });
    return timeCount;
  }, [logs]);

  const COLORS = ['#10b981', '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6'];

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 pb-8">
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-lg border-b border-zinc-800/50 px-4 py-4" style={{ paddingTop: `calc(env(safe-area-inset-top) + 1rem)` }}>
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white hover:border-zinc-700 transition-all select-none"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold text-white">Statistics</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {logs.length === 0 ? (
          <div className="text-center py-16">
            <PieChart className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
            <p className="text-zinc-400 mb-2">No data yet</p>
            <p className="text-zinc-500 text-sm">Start logging to see your statistics</p>
          </div>
        ) : (
          <>
            {/* Top Brands */}
            {topBrands.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-5"
              >
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  <h2 className="text-white font-semibold text-lg">Top Brands</h2>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topBrands}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="brand" tick={{ fill: '#a1a1aa', fontSize: 12 }} angle={-45} textAnchor="end" height={80} />
                    <YAxis tick={{ fill: '#a1a1aa', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px' }}
                      labelStyle={{ color: '#fff' }}
                      itemStyle={{ color: '#10b981' }}
                    />
                    <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>
            )}

            {/* Average Strength Over Time */}
            {strengthOverTime.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-5"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Zap className="w-5 h-5 text-amber-400" />
                  <h2 className="text-white font-semibold text-lg">Average Strength Over Time</h2>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={strengthOverTime}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="month" tick={{ fill: '#a1a1aa', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#a1a1aa', fontSize: 12 }} label={{ value: 'mg', fill: '#a1a1aa', angle: -90, position: 'insideLeft' }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Line type="monotone" dataKey="avgStrength" stroke="#f59e0b" strokeWidth={3} dot={{ fill: '#f59e0b', r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </motion.div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              {/* Flavor Distribution */}
              {flavorDistribution.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-5"
                >
                  <div className="flex items-center gap-2 mb-4">
                    <PieChart className="w-5 h-5 text-purple-400" />
                    <h2 className="text-white font-semibold text-lg">Flavor Distribution</h2>
                  </div>
                  <ResponsiveContainer width="100%" height={250}>
                    <RePieChart>
                      <Pie
                        data={flavorDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ flavor, percent }) => `${flavor} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {flavorDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px' }}
                      />
                    </RePieChart>
                  </ResponsiveContainer>
                </motion.div>
              )}

              {/* Time of Day */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-5"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className="w-5 h-5 text-teal-400" />
                  <h2 className="text-white font-semibold text-lg">By Time of Day</h2>
                </div>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={byTimeOfDay}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="time" tick={{ fill: '#a1a1aa', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#a1a1aa', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px' }}
                      labelStyle={{ color: '#fff' }}
                      itemStyle={{ color: '#14b8a6' }}
                    />
                    <Bar dataKey="count" fill="#14b8a6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>
            </div>

            {/* Day of Week */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-zinc-900/50 border border-zinc-800/50 rounded-2xl p-5"
            >
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-blue-400" />
                <h2 className="text-white font-semibold text-lg">Consumption by Day of Week</h2>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={byDayOfWeek}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="day" tick={{ fill: '#a1a1aa', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#a1a1aa', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                    itemStyle={{ color: '#3b82f6' }}
                  />
                  <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          </>
        )}
      </main>
    </div>
  );
}