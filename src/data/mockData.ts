import { User, TutorProfile, StudentProfile, ParentProfile, AvailabilitySlot, ClassBooking, ClassReport, Subject, LEARNING_DOMAINS, DomainMark } from '@/types';

function makeDomainMarks(marks: number[]): DomainMark[] {
  return LEARNING_DOMAINS.map((domain, i) => ({
    domain,
    mark: marks[i] ?? 3,
    ...(marks[i] < 2 ? { details: 'Needs improvement' } : {}),
  }));
}

export const subjects: Subject[] = [
  { id: 's1', name: 'Mathematics', color: 'hsl(230, 65%, 28%)' },
  { id: 's2', name: 'English', color: 'hsl(175, 55%, 38%)' },
  { id: 's3', name: 'Science', color: 'hsl(38, 92%, 55%)' },
  { id: 's4', name: 'History', color: 'hsl(0, 72%, 51%)' },
  { id: 's5', name: 'Physics', color: 'hsl(280, 60%, 50%)' },
];

export const mockUsers: User[] = [
  { id: '10f05f40-7f87-4a4b-b44b-207acb90a2c3', name: 'Demo Admin', email: 'admin@tutorpro.com', role: 'admin' },
  { id: '5b4975ee-faf0-4d9c-8a05-e7638a0a1925', name: 'James Wilson', email: 'james@tutorpro.com', role: 'tutor' },
  { id: 'tutor2', name: 'Emily Rodriguez', email: 'emily@tutorpro.com', role: 'tutor' },
  { id: 'c07e3ff5-ff3e-45e0-89e8-515808702199', name: 'Alex Johnson', email: 'alex@student.com', role: 'student' },
  { id: 'student2', name: 'Maya Patel', email: 'maya@student.com', role: 'student' },
  { id: 'e3c84e59-f74e-4cec-8536-7d7608799f90', name: 'David Smith', email: 'david@parent.com', role: 'parent' },
  { id: 'parent2', name: 'Priya Patel', email: 'priya@parent.com', role: 'parent' },
];

export const tutorProfiles: TutorProfile[] = [
  { id: '5b4975ee-faf0-4d9c-8a05-e7638a0a1925', name: 'James Wilson', email: 'james@tutorpro.com', role: 'tutor', subjects: ['Mathematics', 'Physics'], qualifications: ['M.Sc Mathematics', 'Certified Tutor'] },
  { id: 'tutor2', name: 'Emily Rodriguez', email: 'emily@tutorpro.com', role: 'tutor', subjects: ['English', 'History'], qualifications: ['M.A. English Literature', 'TESOL Certified'] },
];

export const studentProfiles: StudentProfile[] = [
  { id: 'c07e3ff5-ff3e-45e0-89e8-515808702199', name: 'Alex Johnson', email: 'alex@student.com', role: 'student', grade: 'Grade 10', parentIds: ['e3c84e59-f74e-4cec-8536-7d7608799f90'], curriculum: 'DSE' },
  { id: 'student2', name: 'Maya Patel', email: 'maya@student.com', role: 'student', grade: 'Grade 8', parentIds: ['parent2'], curriculum: 'IB' },
];

export const parentProfiles: ParentProfile[] = [
  { id: 'e3c84e59-f74e-4cec-8536-7d7608799f90', name: 'David Smith', email: 'david@parent.com', role: 'parent', childrenIds: ['c07e3ff5-ff3e-45e0-89e8-515808702199'], phone: '+852 9123 4567', address: '12 Peak Road, Mid-Levels, Hong Kong', occupation: 'Financial Analyst', preferredContact: 'whatsapp' },
  { id: 'parent2', name: 'Priya Patel', email: 'priya@parent.com', role: 'parent', childrenIds: ['student2'], phone: '+852 6789 0123', address: '88 Repulse Bay Road, Hong Kong', occupation: 'Marketing Director', preferredContact: 'email' },
];

const today = new Date();
const fmt = (d: Date) => d.toISOString().split('T')[0];
const addDays = (d: Date, n: number) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };

export const availabilitySlots: AvailabilitySlot[] = [
  { id: 'av1', tutorId: '5b4975ee-faf0-4d9c-8a05-e7638a0a1925', date: fmt(today), startTime: '09:00', endTime: '10:00', isBooked: true },
  { id: 'av2', tutorId: '5b4975ee-faf0-4d9c-8a05-e7638a0a1925', date: fmt(today), startTime: '10:00', endTime: '11:00', isBooked: false },
  { id: 'av3', tutorId: '5b4975ee-faf0-4d9c-8a05-e7638a0a1925', date: fmt(today), startTime: '14:00', endTime: '15:00', isBooked: true },
  { id: 'av4', tutorId: '5b4975ee-faf0-4d9c-8a05-e7638a0a1925', date: fmt(addDays(today, 1)), startTime: '09:00', endTime: '10:00', isBooked: false },
  { id: 'av5', tutorId: '5b4975ee-faf0-4d9c-8a05-e7638a0a1925', date: fmt(addDays(today, 1)), startTime: '11:00', endTime: '12:00', isBooked: false },
  { id: 'av6', tutorId: 'tutor2', date: fmt(today), startTime: '10:00', endTime: '11:00', isBooked: true },
  { id: 'av7', tutorId: 'tutor2', date: fmt(today), startTime: '13:00', endTime: '14:00', isBooked: false },
  { id: 'av8', tutorId: 'tutor2', date: fmt(addDays(today, 2)), startTime: '15:00', endTime: '16:00', isBooked: false },
  // Student availability
  { id: 'av9', tutorId: 'c07e3ff5-ff3e-45e0-89e8-515808702199', date: fmt(today), startTime: '09:00', endTime: '10:00', isBooked: true },
  { id: 'av10', tutorId: 'c07e3ff5-ff3e-45e0-89e8-515808702199', date: fmt(today), startTime: '11:00', endTime: '12:00', isBooked: false },
  { id: 'av11', tutorId: 'c07e3ff5-ff3e-45e0-89e8-515808702199', date: fmt(today), startTime: '14:00', endTime: '15:00', isBooked: false },
  { id: 'av12', tutorId: 'c07e3ff5-ff3e-45e0-89e8-515808702199', date: fmt(addDays(today, 1)), startTime: '09:00', endTime: '10:00', isBooked: false },
  { id: 'av13', tutorId: 'c07e3ff5-ff3e-45e0-89e8-515808702199', date: fmt(addDays(today, 1)), startTime: '15:00', endTime: '16:00', isBooked: false },
  { id: 'av14', tutorId: 'c07e3ff5-ff3e-45e0-89e8-515808702199', date: fmt(addDays(today, 2)), startTime: '10:00', endTime: '11:00', isBooked: false },
  { id: 'av15', tutorId: 'student2', date: fmt(today), startTime: '10:00', endTime: '11:00', isBooked: false },
  { id: 'av16', tutorId: 'student2', date: fmt(today), startTime: '15:00', endTime: '16:00', isBooked: false },
];

export const classBookings: ClassBooking[] = [
  {
    id: 'c1', tutorId: '5b4975ee-faf0-4d9c-8a05-e7638a0a1925', tutorName: 'James Wilson', studentId: 'c07e3ff5-ff3e-45e0-89e8-515808702199', studentName: 'Alex Johnson',
    parentId: 'e3c84e59-f74e-4cec-8536-7d7608799f90', parentName: 'David Smith', subject: 'Mathematics', grade: 'Grade 10',
    date: fmt(today), startTime: '09:00', endTime: '10:00', duration: 60,
    classType: '1:1', mode: 'online', meetingLink: 'https://meet.google.com/abc', status: 'upcoming',
  },
  {
    id: 'c2', tutorId: '5b4975ee-faf0-4d9c-8a05-e7638a0a1925', tutorName: 'James Wilson', studentId: 'c07e3ff5-ff3e-45e0-89e8-515808702199', studentName: 'Alex Johnson',
    parentId: 'e3c84e59-f74e-4cec-8536-7d7608799f90', parentName: 'David Smith', subject: 'Physics', grade: 'Grade 10',
    date: fmt(addDays(today, 2)), startTime: '14:00', endTime: '15:00', duration: 60,
    classType: '1:1', mode: 'online', meetingLink: 'https://meet.google.com/def', status: 'upcoming',
  },
  {
    id: 'c3', tutorId: 'tutor2', tutorName: 'Emily Rodriguez', studentId: 'student2', studentName: 'Maya Patel',
    parentId: 'parent2', parentName: 'Priya Patel', subject: 'English', grade: 'Grade 8',
    date: fmt(today), startTime: '10:00', endTime: '11:00', duration: 60,
    classType: '1:1', mode: 'in-person', location: 'Room 204, Learning Center', status: 'upcoming',
  },
  {
    id: 'c4', tutorId: '5b4975ee-faf0-4d9c-8a05-e7638a0a1925', tutorName: 'James Wilson', studentId: 'student2', studentName: 'Maya Patel',
    parentId: 'parent2', parentName: 'Priya Patel', subject: 'Mathematics', grade: 'Grade 8',
    date: fmt(addDays(today, -1)), startTime: '09:00', endTime: '10:00', duration: 60,
    classType: '1:1', mode: 'online', meetingLink: 'https://meet.google.com/ghi', status: 'completed',
  },
  {
    id: 'c5', tutorId: 'tutor2', tutorName: 'Emily Rodriguez', studentId: 'c07e3ff5-ff3e-45e0-89e8-515808702199', studentName: 'Alex Johnson',
    parentId: 'e3c84e59-f74e-4cec-8536-7d7608799f90', parentName: 'David Smith', subject: 'English', grade: 'Grade 10',
    date: fmt(addDays(today, -3)), startTime: '11:00', endTime: '12:00', duration: 60,
    classType: '1:1', mode: 'online', status: 'completed',
  },
  {
    id: 'c6', tutorId: '5b4975ee-faf0-4d9c-8a05-e7638a0a1925', tutorName: 'James Wilson', studentId: 'c07e3ff5-ff3e-45e0-89e8-515808702199', studentName: 'Alex Johnson',
    parentId: 'e3c84e59-f74e-4cec-8536-7d7608799f90', parentName: 'David Smith', subject: 'Mathematics', grade: 'Grade 10',
    date: fmt(addDays(today, -5)), startTime: '09:00', endTime: '10:00', duration: 60,
    classType: '1:1', mode: 'online', status: 'completed',
  },
];

export const classReports: ClassReport[] = [
  {
    id: 'r1', classId: 'c4', tutorId: '5b4975ee-faf0-4d9c-8a05-e7638a0a1925', studentId: 'student2',
    topic: 'Quadratic Equations',
    domainMarks: makeDomainMarks([4, 3, 4, 3, 4, 3, 2, 4, 3, 3, 5]),
    totalScore: 38, maxScore: 55,
    learningObjectivesText: 'Understand core concepts of quadratic equations',
    learningObjectivesMark: 4,
    conceptsCovered: 'Quadratic equations, factoring, and graphing parabolas',
    studentLearningObjectives: 'Master factoring techniques and graphing',
    topicsTaught: 'Quadratic equations, factoring, and graphing parabolas',
    performanceSummary: 'Maya showed excellent understanding of factoring. Needs more practice with graphing.',
    homeworkAssigned: 'Complete exercises 5.1-5.4 on page 142. Practice graphing 3 quadratic functions.',
    nextSteps: 'Move to completing the square method. Review graphing concepts at start of next class.',
    attendanceStatus: 'present',
    internalNote: 'Maya may benefit from additional visual aids for graphing concepts.',
    submittedAt: addDays(today, -1).toISOString(),
  },
  {
    id: 'r2', classId: 'c5', tutorId: 'tutor2', studentId: 'c07e3ff5-ff3e-45e0-89e8-515808702199',
    topic: 'Essay Writing',
    domainMarks: makeDomainMarks([3, 4, 3, 5, 4, 5, 2, 4, 4, 3, 2]),
    totalScore: 39, maxScore: 55,
    learningObjectivesText: 'Develop strong essay structure and argumentation',
    learningObjectivesMark: 4,
    conceptsCovered: 'Essay structure, thesis statements, and paragraph transitions',
    studentLearningObjectives: 'Write coherent persuasive essays',
    topicsTaught: 'Essay structure, thesis statements, and paragraph transitions',
    performanceSummary: 'Alex has improved significantly in organizing essays. Thesis statements are becoming stronger.',
    homeworkAssigned: 'Write a 500-word persuasive essay on a topic of choice. Focus on strong transitions.',
    nextSteps: 'Begin working on argumentative essay techniques. Review submitted essay next class.',
    attendanceStatus: 'present',
    submittedAt: addDays(today, -3).toISOString(),
  },
  {
    id: 'r3', classId: 'c6', tutorId: '5b4975ee-faf0-4d9c-8a05-e7638a0a1925', studentId: 'c07e3ff5-ff3e-45e0-89e8-515808702199',
    topic: 'Trigonometry Basics',
    domainMarks: makeDomainMarks([3, 3, 2, 3, 3, 3, 3, 3, 4, 3, 4]),
    totalScore: 34, maxScore: 55,
    learningObjectivesText: 'Understand core concepts',
    learningObjectivesMark: 3,
    conceptsCovered: 'Trigonometry basics: sine, cosine, tangent ratios',
    studentLearningObjectives: 'Apply trig ratios to word problems',
    topicsTaught: 'Trigonometry basics: sine, cosine, tangent ratios',
    performanceSummary: 'Good grasp of basic ratios. Struggled with word problems involving angle of elevation.',
    homeworkAssigned: 'Textbook problems 7.1-7.3. Draw diagrams for each word problem before solving.',
    nextSteps: 'Continue trig word problems. Introduce inverse trig functions.',
    attendanceStatus: 'absent',
    internalNote: 'Alex was 10 minutes late. Mentioned traffic issues.',
    submittedAt: addDays(today, -5).toISOString(),
  },
];

export const demoCredentials = [
  { role: 'Admin', email: 'admin@tutorpro.com', password: 'demo' },
  { role: 'Tutor', email: 'james@tutorpro.com', password: 'demo' },
  { role: 'Student', email: 'alex@student.com', password: 'demo' },
  { role: 'Parent', email: 'david@parent.com', password: 'demo' },
];
