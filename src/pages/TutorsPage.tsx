import { useState, useMemo } from 'react';
import { tutorProfiles } from '@/data/mockData';
import { GraduationCap, BookOpen, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';

export default function TutorsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return tutorProfiles;
    const q = search.toLowerCase();
    return tutorProfiles.filter(
      t => t.name.toLowerCase().includes(q) || t.subjects.some(s => s.toLowerCase().includes(q)) || t.email.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Tutors</h1>
        <p className="text-muted-foreground">Manage your tutor roster</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, subject, or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(t => (
          <div
            key={t.id}
            onClick={() => navigate(`/user/${t.id}`)}
            className="rounded-xl border border-border bg-card p-5 shadow-card hover:shadow-card-hover transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-sm font-bold text-primary-foreground">
                {t.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h3 className="font-heading font-semibold text-foreground">{t.name}</h3>
                <p className="text-xs text-muted-foreground">{t.email}</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t.subjects.join(', ')}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>{t.qualifications.join(', ')}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
