import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import { AuthProvider, useAuth } from "@/contexts/auth";

import Login from "@/pages/login";

import Dashboard from "@/pages/dashboard";
import Students from "@/pages/students";
import StudentDetail from "@/pages/student-detail";
import Companies from "@/pages/companies";
import CompanyDetail from "@/pages/company-detail";
import Opportunities from "@/pages/opportunities";
import OpportunityDetail from "@/pages/opportunity-detail";
import Applications from "@/pages/applications";
import AdminUsers from "@/pages/admin/users";
import NotFound from "@/pages/not-found";

import StudentDashboard from "@/pages/student/dashboard";
import StudentOpportunities from "@/pages/student/opportunities";
import StudentApplications from "@/pages/student/applications";
import StudentProfile from "@/pages/student/profile";

import CompanyDashboard from "@/pages/company/dashboard";
import CompanyOpportunities from "@/pages/company/opportunities";
import CompanyApplicants from "@/pages/company/applicants";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function Router() {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground text-sm animate-pulse">Loading…</div>
      </div>
    );
  }

  if (!user) {
    return (
      <Switch>
        <Route path="/login" component={Login} />
        <Route>
          <Redirect to="/login" />
        </Route>
      </Switch>
    );
  }

  if (user.role === "student") {
    return (
      <Layout>
        <Switch>
          <Route path="/student" component={StudentDashboard} />
          <Route path="/student/opportunities" component={StudentOpportunities} />
          <Route path="/student/applications" component={StudentApplications} />
          <Route path="/student/profile" component={StudentProfile} />
          <Route>
            <Redirect to="/student" />
          </Route>
        </Switch>
      </Layout>
    );
  }

  if (user.role === "company") {
    return (
      <Layout>
        <Switch>
          <Route path="/company" component={CompanyDashboard} />
          <Route path="/company/opportunities" component={CompanyOpportunities} />
          <Route path="/company/applicants" component={CompanyApplicants} />
          <Route>
            <Redirect to="/company" />
          </Route>
        </Switch>
      </Layout>
    );
  }

  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/students" component={Students} />
        <Route path="/students/:id" component={StudentDetail} />
        <Route path="/companies" component={Companies} />
        <Route path="/companies/:id" component={CompanyDetail} />
        <Route path="/opportunities" component={Opportunities} />
        <Route path="/opportunities/:id" component={OpportunityDetail} />
        <Route path="/applications" component={Applications} />
        <Route path="/users" component={AdminUsers} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
