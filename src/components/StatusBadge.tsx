import { ClassStatus, AttendanceStatus } from '@/types';
import { cn } from '@/lib/utils';

const classStatusStyles: Record<ClassStatus, string> = {
  upcoming: 'bg-info/10 text-info border-info/20',
  completed: 'bg-success/10 text-success border-success/20',
  cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
  rescheduled: 'bg-warning/10 text-warning border-warning/20',
};

const attendanceStyles: Record<AttendanceStatus, string> = {
  present: 'bg-success/10 text-success border-success/20',
  absent: 'bg-destructive/10 text-destructive border-destructive/20',
};

export function ClassStatusBadge({ status }: { status: ClassStatus }) {
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize', classStatusStyles[status])}>
      {status}
    </span>
  );
}

export function AttendanceBadge({ status }: { status: AttendanceStatus }) {
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize', attendanceStyles[status])}>
      {status}
    </span>
  );
}
