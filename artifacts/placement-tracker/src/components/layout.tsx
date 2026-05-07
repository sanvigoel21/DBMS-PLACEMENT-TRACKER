import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Users, Building2, Briefcase, FileText,
  Menu, X, LogOut, GraduationCap, ChevronRight, Shield,
} from "lucide-react";
import { ReactNode, useState } from "react";
import { useAuth, UserRole } from "@/contexts/auth";
import { Button } from "@/components/ui/button";

const adminNavItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Students", href: "/students", icon: Users },
  { name: "Companies", href: "/companies", icon: Building2 },
  { name: "Opportunities", href: "/opportunities", icon: Briefcase },
  { name: "Applications", href: "/applications", icon: FileText },
  { name: "Portal Users", href: "/users", icon: Shield },
];

const studentNavItems = [
  { name: "My Dashboard", href: "/student", icon: LayoutDashboard },
  { name: "Browse Opportunities", href: "/student/opportunities", icon: Briefcase },
  { name: "My Applications", href: "/student/applications", icon: FileText },
  { name: "My Profile", href: "/student/profile", icon: GraduationCap },
];

const companyNavItems = [
  { name: "Dashboard", href: "/company", icon: LayoutDashboard },
  { name: "Our Opportunities", href: "/company/opportunities", icon: Briefcase },
  { name: "Applicants", href: "/company/applicants", icon: Users },
];

function getNavItems(role: UserRole) {
  if (role === "student") return studentNavItems;
  if (role === "company") return companyNavItems;
  return adminNavItems;
}

function getPortalLabel(role: UserRole) {
  if (role === "student") return "Student Portal";
  if (role === "company") return "Company Portal";
  return "Admin Portal";
}

interface SidebarContentProps {
  role: UserRole;
  location: string;
  onNavigate?: () => void;
  onLogout: () => void;
  userName: string;
  userEmail: string;
}

function SidebarContent({ role, location, onNavigate, onLogout, userName, userEmail }: SidebarContentProps) {
  const navItems = getNavItems(role);

  return (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-sidebar-border">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-primary/10 rounded-lg">
            <GraduationCap className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-sidebar-foreground">PlacementHub</h1>
            <p className="text-xs text-sidebar-foreground/60">{getPortalLabel(role)}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? location === "/"
              : item.href === "/student" || item.href === "/company"
              ? location === item.href
              : location.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm ${
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
            >
              <item.icon className="h-4 w-4 flex-shrink-0" />
              <span className="flex-1">{item.name}</span>
              {isActive && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-3 py-2 mb-1">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-semibold text-primary">{userName.charAt(0).toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{userName}</p>
            <p className="text-xs text-sidebar-foreground/60 truncate">{userEmail}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-sidebar-foreground/75 hover:text-destructive hover:bg-destructive/10"
          onClick={onLogout}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return <>{children}</>;

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar - desktop always visible, mobile slides in */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-sidebar text-sidebar-foreground flex flex-col border-r border-sidebar-border transition-transform duration-200 ease-in-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <SidebarContent
          role={user.role}
          location={location}
          onNavigate={() => setMobileOpen(false)}
          onLogout={logout}
          userName={user.name}
          userEmail={user.email}
        />
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile top bar */}
        <header className="h-14 border-b bg-card flex items-center px-4 gap-3 md:hidden flex-shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            <span className="font-semibold text-sm">PlacementHub</span>
          </div>
          <div className="ml-auto">
            <span className="text-xs text-muted-foreground capitalize">{user.role}</span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
