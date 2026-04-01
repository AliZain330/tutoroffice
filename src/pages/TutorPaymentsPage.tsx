import { TutorPaymentTab } from '@/components/TutorPaymentTab';

export default function TutorPaymentsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Payments & Proofs</h1>
        <p className="text-muted-foreground">View your earnings and confirm payment proofs</p>
      </div>
      <TutorPaymentTab />
    </div>
  );
}
