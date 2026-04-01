import {
  LayoutDashboard, Calendar, BookOpen, Users, Clock, FileText, Settings, LogOut, GraduationCap, UserCheck, ClipboardList, UserPlus, MessageSquare, DollarSign
} from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { NewAdditionDialog } from '@/components/NewAdditionDialog';
import scholifyLogo from '@/assets/scholify-logo.jpg';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarFooter, useSidebar,
} from '@/components/ui/sidebar';

const navByRole = {
  admin: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'Calendar', url: '/calendar', icon: Calendar },
    { title: 'Bookings', url: '/bookings', icon: BookOpen },
    { title: 'Tutors', url: '/tutors', icon: GraduationCap },
    { title: 'Students', url: '/students', icon: Users },
    { title: 'Consultations', url: '/consultations', icon: MessageSquare },
    { title: 'Reports', url: '/reports', icon: FileText },
  ],
  tutor: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'My Calendar', url: '/calendar', icon: Calendar },
    { title: 'Availability', url: '/availability', icon: Clock },
    { title: 'My Classes', url: '/bookings', icon: BookOpen },
    { title: 'Payments', url: '/payments', icon: DollarSign },
    { title: 'Submit Report', url: '/submit-report', icon: ClipboardList },
    { title: 'Reports', url: '/reports', icon: FileText },
  ],
  student: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'My Calendar', url: '/calendar', icon: Calendar },
    { title: 'My Availability', url: '/availability', icon: Clock },
    { title: 'My Classes', url: '/bookings', icon: BookOpen },
    { title: 'Reports', url: '/reports', icon: FileText },
  ],
  parent: [
    { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
    { title: 'Calendar', url: '/calendar', icon: Calendar },
    { title: 'Classes', url: '/bookings', icon: BookOpen },
    { title: 'Tutors', url: '/parent-tutors', icon: GraduationCap },
    { title: 'Reports', url: '/reports', icon: FileText },
    { title: 'Attendance', url: '/attendance', icon: UserCheck },
  ],
};

export function AppSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { setOpenMobile, isMobile } = useSidebar();
  const [showNewAddition, setShowNewAddition] = useState(false);
  if (!user) return null;

  const closeMobileSidebar = () => {
    if (isMobile) setOpenMobile(false);
  };

  const items = navByRole[user.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <Sidebar className="border-r-0">
      <div className="p-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <img src={scholifyLogo} alt="Scholify" className="w-9 h-9 rounded-lg object-contain" />
          <div>
            <h2 className="font-heading text-sm font-bold text-sidebar-primary-foreground">Scholify</h2>
            <p className="text-xs text-sidebar-foreground/60 capitalize">{user.role} Portal</p>
          </div>
        </div>
      </div>
      <SidebarContent className="px-3 py-4">
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50 text-[10px] uppercase tracking-widest font-semibold mb-2">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === '/dashboard'}
                      onClick={closeMobileSidebar}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    >
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      {user.role === 'admin' && (
        <div className="px-3 pb-2">
          <button
            onClick={() => setShowNewAddition(true)}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-primary bg-primary/10 hover:bg-primary/20 transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>New Addition</span>
          </button>
        </div>
      )}
      <SidebarFooter className="p-3 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-xs font-semibold text-primary-foreground">
            {user.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-primary-foreground truncate">{user.name}</p>
            <p className="text-xs text-sidebar-foreground/50 truncate">{user.email}</p>
          </div>
        </div>
        <button
          onClick={() => { navigate('/profile'); closeMobileSidebar(); }}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
        >
          <Settings className="w-4 h-4" />
          <span>Profile Settings</span>
        </button>
        <button
          onClick={() => { handleLogout(); closeMobileSidebar(); }}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </SidebarFooter>
      <NewAdditionDialog open={showNewAddition} onClose={() => setShowNewAddition(false)} />
    </Sidebar>
  );
}
