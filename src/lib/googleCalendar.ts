import { ClassBooking } from '@/types';

export function buildGoogleCalendarUrl(booking: ClassBooking): string {
  // Parse date and times into start/end ISO strings
  const [year, month, day] = booking.date.split('-').map(Number);
  const [startH, startM] = booking.startTime.split(':').map(Number);
  const [endH, endM] = booking.endTime.split(':').map(Number);

  const start = new Date(year, month - 1, day, startH, startM);
  const end = new Date(year, month - 1, day, endH, endM);

  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  const details = [
    `Student: ${booking.studentName}`,
    `Type: ${booking.classType === 'group' ? 'Group' : '1:1'}`,
    booking.mode === 'online' && booking.meetingLink
      ? `Meeting Link: ${booking.meetingLink}`
      : '',
    booking.mode === 'in-person' && booking.location
      ? `Location: ${booking.location}`
      : '',
    booking.notes ? `Notes: ${booking.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const location =
    booking.mode === 'online'
      ? booking.meetingLink || 'Online'
      : booking.location || 'In-person';

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${booking.subject} - ${booking.studentName}`,
    dates: `${fmt(start)}/${fmt(end)}`,
    details,
    location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
