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
import { Loader2, MapPin, Sparkles, Check } from 'lucide-react';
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
    product: '',
    strength_mg: '',
    flavor: '',
    city: '',
    latitude: null,
    longitude: null,
    notes: ''
  });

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
    if (!formData.brand || !formData.product) {
      toast.error('Please fill in brand and product');
      return;
    }

    setSubmitting(true);

    await base44.entities.SnusLog.create({
      user_id: user.id,
      brand: formData.brand,
      product: formData.product,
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
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-lg border-b border-zinc-800/50 px-4 py-4">
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl font-bold text-white">Log Snus</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">
        <motion.form
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div className="space-y-2">
            <Label className="text-zinc-300">Brand *</Label>
            <Input
              value={formData.brand}
              onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
              placeholder="e.g., VELO, ZYN, Siberia"
              className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 h-12 rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-zinc-300">Product *</Label>
            <Input
              value={formData.product}
              onChange={(e) => setFormData({ ...formData, product: e.target.value })}
              placeholder="e.g., Arctic Mint Strong"
              className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 h-12 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Strength (mg)</Label>
              <Input
                type="number"
                value={formData.strength_mg}
                onChange={(e) => setFormData({ ...formData, strength_mg: e.target.value })}
                placeholder="e.g., 16"
                className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 h-12 rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Flavor</Label>
              <Input
                value={formData.flavor}
                onChange={(e) => setFormData({ ...formData, flavor: e.target.value })}
                placeholder="e.g., Mint"
                className="bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 h-12 rounded-xl"
              />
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
            className="w-full h-12 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold rounded-xl"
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