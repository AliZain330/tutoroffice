import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Calendar, FileText, Users, ArrowRight, Shield, BookOpen, User, GraduationCap } from 'lucide-react';
import { demoCredentials } from '@/data/mockData';
import scholifyLogo from '@/assets/scholify-logo.jpg';

export default function Home() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const demoIcons: Record<string, React.ReactNode> = {
    Admin: <Shield className="w-5 h-5" />,
    Tutor: <BookOpen className="w-5 h-5" />,
    Student: <GraduationCap className="w-5 h-5" />,
    Parent: <User className="w-5 h-5" />,
  };

  const [loggingIn, setLoggingIn] = useState(false);

  const handleDemoLogin = async (email: string, password: string) => {
    setLoggingIn(true);
    const result = await login(email, password);
    if (result.error) {
      setLoggingIn(false);
    }
    // Navigation will be handled by useEffect below
  };

  // Redirect once authenticated after demo login
  useEffect(() => {
    if (loggingIn && isAuthenticated) {
      navigate('/dashboard');
    }
  }, [loggingIn, isAuthenticated, navigate]);
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <header className="gradient-hero text-primary-foreground">
        <nav className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={scholifyLogo} alt="Scholify" className="w-9 h-9 rounded-lg object-contain" />
            <span className="font-heading font-bold text-lg">Scholify</span>
          </div>
          <Button
            variant="secondary"
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
          >
            {isAuthenticated ? 'Dashboard' : 'Sign In'}
          </Button>
        </nav>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-heading font-bold mb-6 leading-tight">
            Smart Tutoring<br />Management Platform
          </h1>
          <p className="text-lg md:text-xl text-primary-foreground/70 max-w-2xl mx-auto mb-10">
            Schedule classes, track student progress, and streamline your tutoring operations — all in one place.
          </p>
          <div className="flex gap-3 justify-center">
            <Button size="lg" variant="secondary" onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}>
              Get Started <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </header>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground text-center mb-12">
          Everything you need to run your tutoring business
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Calendar, title: 'Smart Scheduling', desc: 'Manage tutor availability and book classes effortlessly' },
            { icon: FileText, title: 'Class Reports', desc: 'Track topics, homework, and student progress after each session' },
            { icon: Users, title: 'Role-Based Access', desc: 'Separate dashboards for admins, tutors, students, and parents' },
            { icon: GraduationCap, title: 'Progress Tracking', desc: 'Monitor attendance, performance, and learning outcomes' },
          ].map((f, i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-6 shadow-card hover:shadow-card-hover transition-shadow text-center">
              <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4">
                <f.icon className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-heading font-semibold text-foreground mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Demo Logins */}
      <section className="max-w-6xl mx-auto px-6 py-20 border-t border-border">
        <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground text-center mb-4">
          Try a Demo
        </h2>
        <p className="text-muted-foreground text-center mb-10">
          Explore the platform from different perspectives
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {demoCredentials.map((cred) => (
            <button
              key={cred.role}
              onClick={() => handleDemoLogin(cred.email, cred.password)}
              className="rounded-xl border border-border bg-card p-5 shadow-card hover:shadow-card-hover hover:border-primary/40 transition-all text-center sm:text-left group"
            >
              <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center mb-3 text-primary-foreground mx-auto sm:mx-0">
                {demoIcons[cred.role]}
              </div>
              <h3 className="font-heading font-semibold text-foreground">{cred.role}</h3>
              <p className="text-xs text-muted-foreground mt-1">Click to explore →</p>
            </button>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 text-center">
        <p className="text-sm text-muted-foreground">© 2026 TutorPro. All rights reserved.</p>
      </footer>
    </div>
  );
}
