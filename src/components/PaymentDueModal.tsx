import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DollarSign, Upload, Loader2 } from 'lucide-react';
import { useTutorWage, useUpdateWage, useCreatePayment, useUploadPaymentProof } from '@/hooks/usePayments';
import { classBookings } from '@/data/mockData';

interface Props {
  open: boolean;
  onClose: () => void;
  tutorId: string;
  tutorName: string;
  unpaidHours: number;
}

export function PaymentDueModal({ open, onClose, tutorId, tutorName, unpaidHours }: Props) {
  const { data: wage } = useTutorWage(tutorId);
  const updateWage = useUpdateWage();
  const createPayment = useCreatePayment();
  const uploadProof = useUploadPaymentProof();

  const [view, setView] = useState<'details' | 'pay'>('details');
  const [newRate, setNewRate] = useState('');
  const [editingRate, setEditingRate] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const hourlyRate = wage?.hourly_rate ?? 0;
  const totalDue = unpaidHours * hourlyRate;

  const handleSaveRate = async () => {
    const rate = parseFloat(newRate);
    if (isNaN(rate) || rate < 0) return;
    await updateWage.mutateAsync({ tutorId, hourlyRate: rate });
    setEditingRate(false);
    setNewRate('');
  };

  const handlePayDues = async () => {
    if (!file) return;
    setSubmitting(true);
    try {
      const proofUrl = await uploadProof.mutateAsync(file);
      await createPayment.mutateAsync({
        tutorId,
        amount: totalDue,
        hoursPaid: unpaidHours,
        hourlyRate,
        proofUrl,
      });
      setView('details');
      setFile(null);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-primary" />
            Payment Due — {tutorName}
          </DialogTitle>
        </DialogHeader>

        {view === 'details' ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <p className="text-xs text-muted-foreground">Unpaid Hours</p>
                <p className="text-xl font-bold text-foreground">{unpaidHours.toFixed(1)}h</p>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-3">
                <p className="text-xs text-muted-foreground">Hourly Wage</p>
                <p className="text-xl font-bold text-foreground">${hourlyRate.toFixed(2)}</p>
              </div>
            </div>
            <div className="rounded-lg border-2 border-primary/20 bg-primary/5 p-4 text-center">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Amount Due</p>
              <p className="text-3xl font-heading font-bold text-primary">${totalDue.toFixed(2)}</p>
            </div>

            {editingRate ? (
              <div className="space-y-2">
                <Label>New Hourly Rate ($)</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newRate}
                    onChange={e => setNewRate(e.target.value)}
                    placeholder={String(hourlyRate)}
                  />
                  <Button onClick={handleSaveRate} disabled={updateWage.isPending}>Save</Button>
                  <Button variant="ghost" onClick={() => setEditingRate(false)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => { setEditingRate(true); setNewRate(String(hourlyRate)); }}>
                  Change Hourly Wage
                </Button>
                <Button className="flex-1" onClick={() => setView('pay')} disabled={totalDue <= 0}>
                  Pay Dues
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-lg border border-border bg-muted/30 p-4 text-center">
              <p className="text-sm text-muted-foreground">Amount to Pay</p>
              <p className="text-2xl font-bold text-primary">${totalDue.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground mt-1">{unpaidHours.toFixed(1)} hours × ${hourlyRate.toFixed(2)}/hr</p>
            </div>

            <div className="space-y-2">
              <Label>Upload Payment Proof</Label>
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                {file ? (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-foreground">{file.name}</p>
                    <Button variant="ghost" size="sm" onClick={() => setFile(null)}>Remove</Button>
                  </div>
                ) : (
                  <label className="cursor-pointer space-y-2 block">
                    <Upload className="w-8 h-8 mx-auto text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Click to upload screenshot</p>
                    <input type="file" className="hidden" accept="image/*,.pdf" onChange={e => setFile(e.target.files?.[0] || null)} />
                  </label>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setView('details')}>Back</Button>
              <Button className="flex-1" onClick={handlePayDues} disabled={!file || submitting}>
                {submitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Processing...</> : 'Submit Payment'}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
