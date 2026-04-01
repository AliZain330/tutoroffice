import { useAuth } from '@/contexts/AuthContext';
import { useTutorWage, usePaymentRecords, useConfirmPayment } from '@/hooks/usePayments';
import { classBookings } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { CheckCircle, Clock, DollarSign, ExternalLink, Image } from 'lucide-react';
import { cn } from '@/lib/utils';

function getCompletedHours(tutorId: string) {
  return classBookings
    .filter(c => c.tutorId === tutorId && c.status === 'completed')
    .reduce((sum, c) => sum + c.duration / 60, 0);
}

export function TutorPaymentTab() {
  const { user } = useAuth();
  const tutorId = user?.id || '';
  const { data: wage } = useTutorWage(tutorId);
  const { data: payments = [] } = usePaymentRecords(tutorId, 5);
  const confirmPayment = useConfirmPayment();

  const totalHours = getCompletedHours(tutorId);
  const confirmedPaidHours = payments
    .filter(p => p.status === 'confirmed')
    .reduce((sum, p) => sum + p.hours_paid, 0);
  const pendingPaidHours = payments
    .filter(p => p.status === 'pending')
    .reduce((sum, p) => sum + p.hours_paid, 0);

  const hourlyRate = wage?.hourly_rate ?? 0;
  const unpaidHours = Math.max(0, totalHours - confirmedPaidHours - pendingPaidHours);
  const expectedPayment = unpaidHours * hourlyRate;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-card p-4 shadow-card">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">Total Working Hours</p>
          </div>
          <p className="text-2xl font-heading font-bold text-foreground">{totalHours.toFixed(1)}h</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 shadow-card">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-4 h-4 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">Hourly Rate</p>
          </div>
          <p className="text-2xl font-heading font-bold text-foreground">${hourlyRate.toFixed(2)}</p>
        </div>
        <div className="rounded-xl border-2 border-primary/20 bg-primary/5 p-4">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-4 h-4 text-primary" />
            <p className="text-xs text-primary">Expected Payment</p>
          </div>
          <p className="text-2xl font-heading font-bold text-primary">${expectedPayment.toFixed(2)}</p>
          <p className="text-xs text-muted-foreground">{unpaidHours.toFixed(1)} unpaid hours</p>
        </div>
      </div>

      {/* Payment Proofs */}
      <div>
        <h3 className="text-lg font-heading font-semibold text-foreground mb-3">Payment Proofs (Last 5 Months)</h3>
        {payments.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No payment records yet</p>
        ) : (
          <div className="space-y-3">
            {payments.map(p => (
              <div key={p.id} className="rounded-xl border border-border bg-card p-4 shadow-card">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-foreground">${p.amount.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {p.hours_paid.toFixed(1)}h × ${p.hourly_rate_at_payment.toFixed(2)}/hr
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(p.paid_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.proof_url && (
                      <a href={p.proof_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                        <Image className="w-4 h-4" />
                      </a>
                    )}
                    {p.status === 'confirmed' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                        <CheckCircle className="w-3 h-3" /> Confirmed
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => confirmPayment.mutate({ paymentId: p.id, tutorId })}
                        disabled={confirmPayment.isPending}
                      >
                        Confirm Payment
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
