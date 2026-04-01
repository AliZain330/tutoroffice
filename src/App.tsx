import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CalendarPage from "./pages/CalendarPage";
import BookingsPage from "./pages/BookingsPage";
import ReportsPage from "./pages/ReportsPage";
import AvailabilityPage from "./pages/AvailabilityPage";
import SubmitReportPage from "./pages/SubmitReportPage";
import ClassDetailPage from "./pages/ClassDetailPage";
import TutorsPage from "./pages/TutorsPage";
import StudentsPage from "./pages/StudentsPage";
import AttendancePage from "./pages/AttendancePage";
import AppLayout from "./components/layout/AppLayout";
import UserProfilePage from "./pages/UserProfilePage";
import OnboardingPage from "./pages/OnboardingPage";
import ProfilePage from "./pages/ProfilePage";
import ParentTutorsPage from "./pages/ParentTutorsPage";
import ConsultationRequestsPage from "./pages/ConsultationRequestsPage";
import TutorPaymentsPage from "./pages/TutorPaymentsPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/bookings" element={<BookingsPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/availability" element={<AvailabilityPage />} />
              <Route path="/submit-report" element={<SubmitReportPage />} />
              <Route path="/class/:id" element={<ClassDetailPage />} />
              <Route path="/tutors" element={<TutorsPage />} />
              <Route path="/students" element={<StudentsPage />} />
              <Route path="/attendance" element={<AttendancePage />} />
              <Route path="/user/:userId" element={<UserProfilePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/parent-tutors" element={<ParentTutorsPage />} />
              <Route path="/consultations" element={<ConsultationRequestsPage />} />
              <Route path="/payments" element={<TutorPaymentsPage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
