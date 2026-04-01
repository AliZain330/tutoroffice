import { useState, useMemo } from 'react';
import { studentProfiles, parentProfiles } from '@/data/mockData';
import { User, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';

export default function StudentsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return studentProfiles;
    const q = search.toLowerCase();
    return studentProfiles.filter(s => {
      const parent = parentProfiles.find(p => p.childrenIds.includes(s.id));
      return s.name.toLowerCase().includes(q) || s.grade.toLowerCase().includes(q) || (parent?.name.toLowerCase().includes(q) ?? false);
    });
  }, [search]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Students</h1>
        <p className="text-muted-foreground">Manage enrolled students</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, grade, or parent..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(s => {
          const parent = parentProfiles.find(p => p.childrenIds.includes(s.id));
          return (
            <div
              key={s.id}
              onClick={() => navigate(`/user/${s.id}`)}
              className="rounded-xl border border-border bg-card p-5 shadow-card hover:shadow-card-hover transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-full gradient-secondary flex items-center justify-center text-sm font-bold text-secondary-foreground">
                  {s.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-foreground">{s.name}</h3>
                  <p className="text-xs text-muted-foreground">{s.grade}</p>
                </div>
              </div>
              {parent && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="w-3.5 h-3.5" />
                  <span>Parent: {parent.name}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
