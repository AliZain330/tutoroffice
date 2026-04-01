import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserPlus, GraduationCap, Users, User, Loader2, Check } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';

type RoleOption = 'tutor' | 'student' | 'parent';

const roleOptions: { value: RoleOption; label: string; icon: typeof GraduationCap; description: string }[] = [
  { value: 'tutor', label: 'Tutor', icon: GraduationCap, description: 'Can teach classes and submit reports' },
  { value: 'student', label: 'Student', icon: Users, description: 'Can attend classes and view reports' },
  { value: 'parent', label: 'Parent', icon: User, description: 'Can monitor child\'s progress' },
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export function NewAdditionDialog({ open, onClose }: Props) {
  const { user } = useAuth();
  const [step, setStep] = useState<'role' | 'email' | 'done'>('role');
  const [selectedRole, setSelectedRole] = useState<RoleOption | null>(null);
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reset = () => {
    setStep('role');
    setSelectedRole(null);
    setEmail('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSelectRole = (role: RoleOption) => {
    setSelectedRole(role);
    setStep('email');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole || !email.trim()) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('authorized_emails').insert({
        email: email.trim().toLowerCase(),
        role: selectedRole,
        added_by: user?.id,
      });

      if (error) {
        if (error.code === '23505') {
          toast.error('This email is already authorized');
        } else {
          toast.error(error.message);
        }
        return;
      }

      setStep('done');
      toast.success(`${selectedRole} email authorized successfully`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-primary" />
            New Addition
          </DialogTitle>
        </DialogHeader>

        {step === 'role' && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">What type of user would you like to add?</p>
            {roleOptions.map(opt => (
              <button
                key={opt.value}
                onClick={() => handleSelectRole(opt.value)}
                className={cn(
                  'w-full flex items-center gap-4 p-4 rounded-xl border border-border bg-card',
                  'hover:border-primary/30 hover:bg-primary/5 transition-all text-left'
                )}
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <opt.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">{opt.label}</p>
                  <p className="text-xs text-muted-foreground">{opt.description}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {step === 'email' && selectedRole && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Adding a new</span>
              <span className="font-medium text-primary capitalize">{selectedRole}</span>
            </div>
            <div className="space-y-2">
              <Label htmlFor="auth-email">Email Address</Label>
              <Input
                id="auth-email"
                type="email"
                placeholder="user@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoFocus
              />
              <p className="text-xs text-muted-foreground">
                This email will be authorized to sign up and access the platform as a {selectedRole}.
              </p>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setStep('role')}>
                Back
              </Button>
              <Button type="submit" className="flex-1" disabled={isSubmitting || !email.trim()}>
                {isSubmitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</> : 'Authorize Email'}
              </Button>
            </div>
          </form>
        )}

        {step === 'done' && (
          <div className="text-center py-4 space-y-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <Check className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground">Email Authorized!</p>
              <p className="text-sm text-muted-foreground mt-1">
                <span className="font-medium">{email}</span> can now sign up as a <span className="capitalize font-medium text-primary">{selectedRole}</span>.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={handleClose}>Close</Button>
              <Button className="flex-1" onClick={reset}>Add Another</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
