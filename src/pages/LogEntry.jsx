import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import BottomNav from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Loader2, MapPin, Sparkles, Check, History, Zap, ChevronDown } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function LogEntry() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [includeLocation, setIncludeLocation] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  const [formData, setFormData] = useState({
    brand: '',
    strength_mg: '',
    flavor: '',
    city: '',
    latitude: null,
    longitude: null,
    notes: ''
  });
  const [strengthDrawerOpen, setStrengthDrawerOpen] = useState(false);
  const [flavorDrawerOpen, setFlavorDrawerOpen] = useState(false);

  const commonStrengths = [3, 6, 9, 12, 16, 20, 24, 30, 43, 50];
  const commonFlavors = [
    'Mint', 'Peppermint', 'Arctic Mint', 'Spearmint',
    'Berry', 'Citrus', 'Coffee', 'Cola', 
    'Wintergreen', 'Cinnamon', 'Vanilla', 'Apple',
    'Mango', 'Melon', 'Licorice'
  ];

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

  // Get recent unique snus entries for quick relog
  const { data: recentSnus = [] } = useQuery({
    queryKey: ['recent-snus', user?.id],
    queryFn: async () => {
      const logs = await base44.entities.SnusLog.filter({ user_id: user.id }, '-created_date', 50);
      // Get unique combinations of brand + strength + flavor
      const seen = new Set();
      return logs.filter(log => {
        const key = `${log.brand}-${log.strength_mg || ''}-${log.flavor || ''}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }).slice(0, 5);
    },
    enabled: !!user
  });

  const handleQuickLog = (log) => {
    setFormData({
      ...formData,
      brand: log.brand,
      strength_mg: log.strength_mg?.toString() || '',
      flavor: log.flavor || ''
    });
  };

  const handleLocationToggle = async (checked) => {
    setIncludeLocation(checked);
    if (checked && !formData.city) {
      setLocationLoading(true);
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            // Use reverse geocoding via LLM
            const result = await base44.integrations.Core.InvokeLLM({
              prompt: `Given coordinates lat: ${latitude}, lng: ${longitude}, what city is this? Respond with just the city name, nothing else.`,
            });
            setFormData(prev => ({
              ...prev,
              city: result.trim(),
              latitude,
              longitude
            }));
            setLocationLoading(false);
          },
          () => {
            toast.error('Could not get location');
            setIncludeLocation(false);
            setLocationLoading(false);
          }
        );
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.brand) {
      toast.error('Please fill in the snus name');
      return;
    }

    setSubmitting(true);

    await base44.entities.SnusLog.create({
      user_id: user.id,
      brand: formData.brand,
      strength_mg: formData.strength_mg ? parseFloat(formData.strength_mg) : null,
      flavor: formData.flavor || null,
      city: includeLocation ? formData.city : null,
      latitude: includeLocation ? formData.latitude : null,
      longitude: includeLocation ? formData.longitude : null,
      notes: formData.notes || null
    });

    // Update log count
    await base44.entities.UserProfile.update(userProfile.id, {
      total_logs: (userProfile.total_logs || 0) + 1
    });

    toast.success('Logged!');
    navigate(createPageUrl('Feed'));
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
          <h1 className="text-xl font-bold text-white">Log Snus</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        {/* Quick Relog Section */}
        {recentSnus.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="flex items-center gap-2 mb-3">
              <History className="w-4 h-4 text-zinc-400" />
              <span className="text-zinc-400 text-sm font-medium">Quick Relog</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
              {recentSnus.map((log, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleQuickLog(log)}
                  className="flex-shrink-0 bg-zinc-900/80 border border-zinc-800 hover:border-emerald-500/50 rounded-xl px-3 py-2 text-left transition-all select-none"
                >
                  <p className="text-white text-sm font-medium truncate max-w-[140px]">{log.brand}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {log.strength_mg && (
                      <span className="flex items-center gap-1 text-amber-400 text-xs">
                        <Zap className="w-3 h-3" />{log.strength_mg}mg
                      </span>
                    )}
                    {log.flavor && (
                      <span className="text-zinc-500 text-xs truncate max-w-[80px]">{log.flavor}</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <motion.form
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div className="space-y-2">
            <Label className="text-zinc-300">Snus *</Label>
            <Input
              value={formData.brand}
              onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
              placeholder="e.g., VELO Arctic Mint Strong"
              className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 h-12 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Strength (mg)</Label>
              <Drawer open={strengthDrawerOpen} onOpenChange={setStrengthDrawerOpen}>
                <DrawerTrigger asChild>
                  <button
                    type="button"
                    className="w-full bg-zinc-900 border border-zinc-800 text-white placeholder:text-zinc-600 h-12 rounded-xl px-3 flex items-center justify-between select-none"
                  >
                    <span className={formData.strength_mg ? 'text-white' : 'text-zinc-600'}>
                      {formData.strength_mg ? `${formData.strength_mg}mg` : 'Select strength'}
                    </span>
                    <ChevronDown className="w-4 h-4 text-zinc-500" />
                  </button>
                </DrawerTrigger>
                <DrawerContent className="bg-zinc-900 border-zinc-800">
                  <DrawerHeader>
                    <DrawerTitle className="text-white">Select Strength</DrawerTitle>
                    <DrawerDescription className="text-zinc-400">Choose nicotine strength in mg</DrawerDescription>
                  </DrawerHeader>
                  <div className="px-4 pb-4 max-h-[50vh] overflow-y-auto">
                    <div className="grid grid-cols-3 gap-2">
                      {commonStrengths.map((strength) => (
                        <button
                          key={strength}
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, strength_mg: strength.toString() });
                            setStrengthDrawerOpen(false);
                          }}
                          className={`h-12 rounded-xl font-medium transition-all select-none ${
                            formData.strength_mg === strength.toString()
                              ? 'bg-emerald-500 text-white'
                              : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                          }`}
                        >
                          {strength}mg
                        </button>
                      ))}
                    </div>
                    <div className="mt-3">
                      <Input
                        type="number"
                        placeholder="Custom strength"
                        className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-600 h-12 rounded-xl"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && e.target.value) {
                            setFormData({ ...formData, strength_mg: e.target.value });
                            setStrengthDrawerOpen(false);
                          }
                        }}
                      />
                    </div>
                  </div>
                  <DrawerFooter>
                    <DrawerClose asChild>
                      <Button variant="outline" className="bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700 select-none">
                        Cancel
                      </Button>
                    </DrawerClose>
                  </DrawerFooter>
                </DrawerContent>
              </Drawer>
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Flavor</Label>
              <Drawer open={flavorDrawerOpen} onOpenChange={setFlavorDrawerOpen}>
                <DrawerTrigger asChild>
                  <button
                    type="button"
                    className="w-full bg-zinc-900 border border-zinc-800 text-white placeholder:text-zinc-600 h-12 rounded-xl px-3 flex items-center justify-between select-none"
                  >
                    <span className={formData.flavor ? 'text-white' : 'text-zinc-600'}>
                      {formData.flavor || 'Select flavor'}
                    </span>
                    <ChevronDown className="w-4 h-4 text-zinc-500" />
                  </button>
                </DrawerTrigger>
                <DrawerContent className="bg-zinc-900 border-zinc-800">
                  <DrawerHeader>
                    <DrawerTitle className="text-white">Select Flavor</DrawerTitle>
                    <DrawerDescription className="text-zinc-400">Choose your snus flavor</DrawerDescription>
                  </DrawerHeader>
                  <div className="px-4 pb-4 max-h-[50vh] overflow-y-auto">
                    <div className="grid grid-cols-2 gap-2">
                      {commonFlavors.map((flavor) => (
                        <button
                          key={flavor}
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, flavor });
                            setFlavorDrawerOpen(false);
                          }}
                          className={`h-12 rounded-xl font-medium transition-all select-none ${
                            formData.flavor === flavor
                              ? 'bg-emerald-500 text-white'
                              : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                          }`}
                        >
                          {flavor}
                        </button>
                      ))}
                    </div>
                    <div className="mt-3">
                      <Input
                        placeholder="Custom flavor"
                        className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-600 h-12 rounded-xl"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && e.target.value) {
                            setFormData({ ...formData, flavor: e.target.value });
                            setFlavorDrawerOpen(false);
                          }
                        }}
                      />
                    </div>
                  </div>
                  <DrawerFooter>
                    <DrawerClose asChild>
                      <Button variant="outline" className="bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700 select-none">
                        Cancel
                      </Button>
                    </DrawerClose>
                  </DrawerFooter>
                </DrawerContent>
              </Drawer>
            </div>
          </div>

          <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-zinc-400" />
                <div>
                  <p className="text-white font-medium text-sm">Add Location</p>
                  <p className="text-zinc-500 text-xs">Share where you're enjoying this</p>
                </div>
              </div>
              <Switch
                checked={includeLocation}
                onCheckedChange={handleLocationToggle}
                disabled={locationLoading}
              />
            </div>
            {locationLoading && (
              <div className="flex items-center gap-2 mt-3 text-zinc-400 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                Getting location...
              </div>
            )}
            {includeLocation && formData.city && (
              <div className="flex items-center gap-2 mt-3 text-emerald-400 text-sm">
                <Check className="w-4 h-4" />
                {formData.city}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-zinc-300">Notes (optional)</Label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="How was it?"
              className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 rounded-xl min-h-[80px] resize-none"
            />
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-12 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold rounded-xl select-none"
          >
            {submitting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Log It
              </>
            )}
          </Button>
        </motion.form>
      </main>

      <BottomNav currentPage="LogEntry" />
    </div>
  );
}