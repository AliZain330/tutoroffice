import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Camera, X, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Curriculum, CURRICULUM_OPTIONS } from '@/types';

const SUBJECT_OPTIONS = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English',
  'History', 'Geography', 'Computer Science', 'Economics', 'Art',
];

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [subjects, setSubjects] = useState<string[]>([]);
  const [curriculum, setCurriculum] = useState<Curriculum | ''>('');
  const [customSubject, setCustomSubject] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      supabase.from('profiles').select('subjects, curriculum').eq('id', user.id).single().then(({ data }) => {
        if (data?.subjects) setSubjects(data.subjects);
        if (data?.curriculum) setCurriculum(data.curriculum as Curriculum);
      });
    }
  }, [user]);

  const toggleSubject = (subject: string) => {
    setSubjects(prev =>
      prev.includes(subject) ? prev.filter(s => s !== subject) : [...prev, subject]
    );
  };

  const addCustomSubject = () => {
    const trimmed = customSubject.trim();
    if (trimmed && !subjects.includes(trimmed)) {
      setSubjects(prev => [...prev, trimmed]);
      setCustomSubject('');
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setIsUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/avatar.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Add cache buster
      const url = `${publicUrl}?t=${Date.now()}`;
      setAvatarUrl(url);

      await supabase.from('profiles').update({ avatar_url: url }).eq('id', user.id);
      await refreshUser();
      toast({ title: 'Profile photo updated' });
    } catch (err: any) {
      toast({ title: 'Upload failed', description: err.message, variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast({ title: 'Name is required', variant: 'destructive' });
      return;
    }
    if (!user) return;

    setIsLoading(true);
    try {
      const updateData: Record<string, any> = { name: name.trim() };
      if (user.role === 'tutor') {
        updateData.subjects = subjects;
      }
      if (user.role === 'student' && curriculum) {
        updateData.curriculum = curriculum;
      }

      const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', user.id);

      if (error) throw error;

      await refreshUser();
      toast({ title: 'Profile updated successfully' });
    } catch (err: any) {
      toast({ title: 'Error saving profile', description: err.message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  const initials = user.name.split(' ').map(n => n[0]).join('');

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Profile Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your account details</p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-8 shadow-sm space-y-6">
        {/* Avatar */}
        <div className="flex items-center gap-6">
          <div className="relative group">
            <Avatar className="w-20 h-20">
              {avatarUrl ? (
                <AvatarImage src={avatarUrl} alt={user.name} />
              ) : null}
              <AvatarFallback className="text-xl font-bold gradient-primary text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <Camera className="w-5 h-5 text-white" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarUpload}
            />
          </div>
          <div>
            <p className="font-medium text-foreground">{user.name}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <Badge variant="outline" className="mt-1 capitalize">{user.role}</Badge>
          </div>
        </div>

        {/* Name */}
        <div className="space-y-2">
          <Label htmlFor="profile-name">Full Name</Label>
          <Input
            id="profile-name"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </div>

        {/* Email (read-only) */}
        <div className="space-y-2">
          <Label>Email</Label>
          <Input value={user.email} disabled className="opacity-60" />
        </div>

        {/* Role (read-only) */}
        <div className="space-y-2">
          <Label>Role</Label>
          <Input value={user.role.charAt(0).toUpperCase() + user.role.slice(1)} disabled className="opacity-60" />
        </div>

        {/* Subjects (tutor only) */}
        {user.role === 'tutor' && (
          <div className="space-y-3">
            <Label>Subjects you teach</Label>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_OPTIONS.map(subject => (
                <Badge
                  key={subject}
                  variant={subjects.includes(subject) ? 'default' : 'outline'}
                  className="cursor-pointer text-sm py-1.5 px-3 transition-colors"
                  onClick={() => toggleSubject(subject)}
                >
                  {subject}
                  {subjects.includes(subject) && <X className="w-3 h-3 ml-1" />}
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Add custom subject..."
                value={customSubject}
                onChange={e => setCustomSubject(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustomSubject())}
              />
              <Button type="button" variant="outline" onClick={addCustomSubject} disabled={!customSubject.trim()}>
                Add
              </Button>
            </div>
          </div>
        )}

        {/* Curriculum (student only) */}
        {user.role === 'student' && (
          <div className="space-y-2">
            <Label>Curriculum</Label>
            <Select value={curriculum} onValueChange={v => setCurriculum(v as Curriculum)}>
              <SelectTrigger>
                <SelectValue placeholder="Select your curriculum" />
              </SelectTrigger>
              <SelectContent>
                {CURRICULUM_OPTIONS.map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <Button onClick={handleSave} disabled={isLoading} className="w-full">
          <Save className="w-4 h-4 mr-2" />
          {isLoading ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}
