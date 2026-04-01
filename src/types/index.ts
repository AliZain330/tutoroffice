export type UserRole = 'admin' | 'tutor' | 'student' | 'parent';
export type Curriculum = 'DSE' | 'IB' | 'IGCSE' | 'AP' | 'Other';

export const CURRICULUM_OPTIONS: { value: Curriculum; label: string }[] = [
  { value: 'DSE', label: 'DSE (HK Diploma)' },
  { value: 'IB', label: 'IB' },
  { value: 'IGCSE', label: 'IGCSE / GCE' },
  { value: 'AP', label: 'AP' },
  { value: 'Other', label: 'Other' },
];

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface TutorProfile extends User {
  role: 'tutor';
  subjects: string[];
  qualifications: string[];
  hourlyRate?: number;
}

export interface StudentProfile extends User {
  role: 'student';
  grade: string;
  parentIds: string[];
  curriculum?: Curriculum;
}

export interface ParentProfile extends User {
  role: 'parent';
  childrenIds: string[];
  phone?: string;
  address?: string;
  occupation?: string;
  preferredContact?: 'email' | 'phone' | 'whatsapp';
}

export interface AvailabilitySlot {
  id: string;
  tutorId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  isBooked: boolean;
}

export type ClassStatus = 'upcoming' | 'completed' | 'cancelled' | 'rescheduled';
export type ClassMode = 'online' | 'in-person';
export type ClassType = '1:1' | 'group';
export type AttendanceStatus = 'present' | 'absent';

export interface ClassBooking {
  id: string;
  tutorId: string;
  tutorName: string;
  studentId: string;
  studentName: string;
  parentId: string;
  parentName: string;
  subject: string;
  grade: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number; // minutes
  classType: ClassType;
  mode: ClassMode;
  meetingLink?: string;
  location?: string;
  status: ClassStatus;
  notes?: string;
}

export const LEARNING_DOMAINS = [
  'Curiosity and enquiry skills',
  'Information processing skills',
  'Problem-solving skills',
  'Creativity',
  'Critical and logical thinking',
  'Verbal reasoning skills',
  'Experimental skills',
  'Learning attitude',
  'Social skills',
  'Resiliency',
  'Numeric Reasoning Skills',
] as const;

export type LearningDomain = typeof LEARNING_DOMAINS[number];

export interface DomainMark {
  domain: LearningDomain;
  mark: number; // 1-5
  details?: string; // required if mark < 2
}

export interface ClassReport {
  id: string;
  classId: string;
  tutorId: string;
  studentId: string;
  // Section 1: Lesson info derived from classId
  topic: string;
  // Section 2: Domains of learning
  domainMarks: DomainMark[];
  totalScore: number; // sum of marks
  maxScore: number; // domains.length * 5
  // Section 3: Teacher feedback
  learningObjectivesText: string;
  learningObjectivesMark: number; // 1-5
  conceptsCovered: string;
  studentLearningObjectives: string;
  // Legacy fields
  topicsTaught: string;
  performanceSummary: string;
  homeworkAssigned: string;
  nextSteps: string;
  attendanceStatus: AttendanceStatus;
  internalNote?: string;
  submittedAt: string;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
}
