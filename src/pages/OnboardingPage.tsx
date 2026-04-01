import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GraduationCap, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { AppRole } from '@/contexts/AuthContext';
import { Curriculum, CURRICULUM_OPTIONS } from '@/types';

const SUBJECT_OPTIONS = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English',
  'History', 'Geography', 'Computer Science', 'Economics', 'Art',
];

export default function OnboardingPage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [role, setRole] = useState<AppRole>('student');
  const [subjects, setSubjects] = useState<string[]>([]);
  const [curriculum, setCurriculum] = useState<Curriculum | ''>('');
  const [customSubject, setCustomSubject] = useState('');
  const [isLoading, setIsLoading] = useState(false);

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

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast({ title: 'Name is required', variant: 'destructive' });
      return;
    }
    if (role === 'tutor' && subjects.length === 0) {
      toast({ title: 'Please select at least one subject', variant: 'destructive' });
      return;
    }
    if (!user) return;

    setIsLoading(true);
    try {
      // Update profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          name: name.trim(),
          onboarding_completed: true,
          subjects: role === 'tutor' ? subjects : [],
          curriculum: role === 'student' && curriculum ? curriculum : null,
        })
        .eq('id', user.id);

      if (profileError) throw profileError;

      // Update role (delete existing default, insert new)
      const { error: deleteError } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', user.id);

      if (deleteError) throw deleteError;

      const { error: roleError } = await supabase
        .from('user_roles')
        .insert({ user_id: user.id, role });

      if (roleError) throw roleError;

      await refreshUser();
      navigate('/dashboard');
    } catch (err: any) {
      toast({ title: 'Error saving profile', description: err.message, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-12 h-12 rounded-xl gradient-secondary flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-secondary-foreground" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Welcome to Scholify</h1>
        </div>

        <div className="bg-card border border-border rounded-2xl p-8 shadow-sm space-y-6">
          <p className="text-muted-foreground text-center">Let's set up your profile to get started.</p>

          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="onboard-name">Full Name</Label>
            <Input
              id="onboard-name"
              placeholder="Enter your full name"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>

          {/* Role */}
          <div className="space-y-3">
            <Label>I am a...</Label>
            <RadioGroup value={role} onValueChange={(v) => setRole(v as AppRole)} className="grid grid-cols-3 gap-3">
              {(['admin', 'tutor', 'student'] as const).map(r => (
                <Label
                  key={r}
                  htmlFor={`role-${r}`}
                  className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 cursor-pointer transition-colors ${
                    role === r ? 'border-primary bg-primary/5' : 'border-border hover:border-muted-foreground/30'
                  }`}
                >
                  <RadioGroupItem value={r} id={`role-${r}`} className="sr-only" />
                  <span className="text-2xl">
                    {r === 'admin' ? '🛡️' : r === 'tutor' ? '👨‍🏫' : '🎓'}
                  </span>
                  <span className="font-medium text-sm capitalize text-foreground">{r === 'admin' ? 'Admin' : r === 'tutor' ? 'Teacher' : 'Student'}</span>
                </Label>
              ))}
            </RadioGroup>
          </div>

          {/* Subjects (only for tutor) */}
          {role === 'tutor' && (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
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
              {subjects.length > 0 && (
                <p className="text-xs text-muted-foreground">{subjects.length} subject(s) selected</p>
              )}
            </div>
          )}

          {/* Curriculum (only for student) */}
          {role === 'student' && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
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

          <Button className="w-full" onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Continue to Dashboard'}
          </Button>
        </div>
      </div>
    </div>
  );
}
