import { useAuth } from "@/contexts/auth";
import { useGetCompanyOpportunities, useListApplications } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Briefcase, Users, CheckCircle2, ArrowRight, TrendingUp } from "lucide-react";
import { format } from "date-fns";

const statusColor: Record<string, string> = {
  applied:     "bg-blue-100 text-blue-800",
  shortlisted: "bg-yellow-100 text-yellow-800",
  interviewed: "bg-purple-100 text-purple-800",
  selected:    "bg-green-100 text-green-800",
  rejected:    "bg-red-100 text-red-800",
};

export default function CompanyDashboard() {
  const { user } = useAuth();
  const companyId = user?.companyId;

  const { data: opportunities, isLoading: oppsLoading } = useGetCompanyOpportunities(
    { id: companyId! },
    { query: { enabled: !!companyId } }
  );

  const oppIds = opportunities?.map((o) => o.id) ?? [];

  const { data: allApplications, isLoading: appsLoading } = useListApplications(
    {},
    { query: { enabled: oppIds.length > 0 } }
  );

  const myApplications = allApplications?.filter((a) => oppIds.includes(a.opportunityId)) ?? [];

  const stats = {
    opportunities: opportunities?.length ?? 0,
    totalApplicants: myApplications.length,
    shortlisted: myApplications.filter((a) => a.status === "shortlisted" || a.status === "interviewed").length,
    selected: myApplications.filter((a) => a.status === "selected").length,
  };

  const recentApps = [...myApplications].reverse().slice(0, 5);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
          {user?.company?.name ?? "Company"} Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">Manage your opportunities and track applicants</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {oppsLoading ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)
        ) : (
          <>
            <Card>
              <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><Briefcase className="h-3.5 w-3.5" />Opportunities</CardTitle></CardHeader>
              <CardContent className="px-4 pb-4"><p className="text-2xl font-bold">{stats.opportunities}</p></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />Total Applicants</CardTitle></CardHeader>
              <CardContent className="px-4 pb-4"><p className="text-2xl font-bold">{stats.totalApplicants}</p></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><TrendingUp className="h-3.5 w-3.5" />Shortlisted</CardTitle></CardHeader>
              <CardContent className="px-4 pb-4"><p className="text-2xl font-bold">{stats.shortlisted}</p></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5" />Selected</CardTitle></CardHeader>
              <CardContent className="px-4 pb-4"><p className="text-2xl font-bold text-green-600">{stats.selected}</p></CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Applicants */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Recent Applicants</CardTitle>
              <CardDescription>Latest applications to your roles</CardDescription>
            </div>
            <Link href="/company/applicants">
              <Button variant="ghost" size="sm" className="gap-1 text-xs">View all <ArrowRight className="h-3 w-3" /></Button>
            </Link>
          </CardHeader>
          <CardContent>
            {appsLoading ? (
              <div className="space-y-3">{Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
            ) : recentApps.length > 0 ? (
              <div className="space-y-3">
                {recentApps.map((app) => (
                  <div key={app.id} className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium leading-tight">{app.student.name}</p>
                      <p className="text-xs text-muted-foreground">{app.opportunity.roleTitle}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{format(new Date(app.appliedAt), "MMM d, yyyy")}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize flex-shrink-0 ${statusColor[app.status] ?? ""}`}>
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-6">No applicants yet</p>
            )}
          </CardContent>
        </Card>

        {/* Posted Opportunities */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Your Opportunities</CardTitle>
              <CardDescription>Roles you've posted</CardDescription>
            </div>
            <Link href="/company/opportunities">
              <Button variant="ghost" size="sm" className="gap-1 text-xs">Manage <ArrowRight className="h-3 w-3" /></Button>
            </Link>
          </CardHeader>
          <CardContent>
            {oppsLoading ? (
              <div className="space-y-3">{Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
            ) : opportunities && opportunities.length > 0 ? (
              <div className="space-y-3">
                {opportunities.slice(0, 5).map((opp) => {
                  const count = myApplications.filter((a) => a.opportunityId === opp.id).length;
                  return (
                    <div key={opp.id} className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium leading-tight">{opp.roleTitle}</p>
                        {opp.package && <p className="text-xs text-primary font-medium">{opp.package}</p>}
                      </div>
                      <span className="text-xs text-muted-foreground flex-shrink-0">{count} applicant{count !== 1 ? "s" : ""}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-6">No opportunities posted yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
