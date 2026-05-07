import { useAuth } from "@/contexts/auth";
import { useListApplications, useListOpportunities } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Briefcase, FileText, CheckCircle2, Clock, TrendingUp, ArrowRight } from "lucide-react";
import { format } from "date-fns";

const statusColor: Record<string, string> = {
  applied: "bg-blue-100 text-blue-800",
  shortlisted: "bg-yellow-100 text-yellow-800",
  interviewed: "bg-purple-100 text-purple-800",
  selected: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

export default function StudentDashboard() {
  const { user } = useAuth();

  const { data: myApplications, isLoading: appsLoading } = useListApplications(
    { studentId: user?.studentId ?? undefined },
    { query: { enabled: !!user?.studentId } }
  );

  const { data: opportunities, isLoading: oppsLoading } = useListOpportunities({});

  const stats = {
    total: myApplications?.length ?? 0,
    selected: myApplications?.filter((a) => a.status === "selected").length ?? 0,
    shortlisted: myApplications?.filter((a) => a.status === "shortlisted" || a.status === "interviewed").length ?? 0,
    pending: myApplications?.filter((a) => a.status === "applied").length ?? 0,
  };

  const recentApps = myApplications?.slice(-5).reverse() ?? [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Welcome back, {user?.student?.name ?? user?.name}!</h1>
        <p className="text-muted-foreground mt-1">Here's your placement overview.</p>
      </div>

      {/* Status banner */}
      {user?.student && (
        <Card className={`border-l-4 ${user.student.placementStatus === "placed" ? "border-l-green-500 bg-green-50" : user.student.placementStatus === "in_progress" ? "border-l-yellow-500 bg-yellow-50" : "border-l-slate-300"}`}>
          <CardContent className="py-3 px-4 flex items-center gap-3">
            <div>
              <p className="text-sm font-medium">Placement Status</p>
              <p className="text-xs text-muted-foreground capitalize">{user.student.placementStatus.replace("_", " ")}</p>
            </div>
            <Badge variant="outline" className="ml-auto capitalize">{user.student.placementStatus.replace("_", " ")}</Badge>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {appsLoading ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)
        ) : (
          <>
            <Card>
              <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><FileText className="h-3.5 w-3.5" />Total Applied</CardTitle></CardHeader>
              <CardContent className="px-4 pb-4"><p className="text-2xl font-bold">{stats.total}</p></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />Pending</CardTitle></CardHeader>
              <CardContent className="px-4 pb-4"><p className="text-2xl font-bold">{stats.pending}</p></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><TrendingUp className="h-3.5 w-3.5" />In Progress</CardTitle></CardHeader>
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
        {/* Recent Applications */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Recent Applications</CardTitle>
              <CardDescription>Your latest activity</CardDescription>
            </div>
            <Link href="/student/applications">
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
                      <p className="text-sm font-medium leading-tight">{app.opportunity.roleTitle}</p>
                      <p className="text-xs text-muted-foreground">{app.opportunity.company.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{format(new Date(app.appliedAt), "MMM d, yyyy")}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize flex-shrink-0 ${statusColor[app.status] ?? ""}`}>
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-6">No applications yet</p>
            )}
          </CardContent>
        </Card>

        {/* Open Opportunities */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Open Opportunities</CardTitle>
              <CardDescription>Recently posted roles</CardDescription>
            </div>
            <Link href="/student/opportunities">
              <Button variant="ghost" size="sm" className="gap-1 text-xs">Browse all <ArrowRight className="h-3 w-3" /></Button>
            </Link>
          </CardHeader>
          <CardContent>
            {oppsLoading ? (
              <div className="space-y-3">{Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
            ) : opportunities && opportunities.length > 0 ? (
              <div className="space-y-3">
                {opportunities.slice(0, 5).map((opp) => (
                  <div key={opp.id} className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium leading-tight">{opp.roleTitle}</p>
                      <p className="text-xs text-muted-foreground">{opp.company.name}</p>
                      {opp.package && <p className="text-xs text-primary font-medium mt-0.5">{opp.package}</p>}
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${opp.type === "internship" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800"}`}>
                      {opp.type === "full_time" ? "Full Time" : "Internship"}
                    </span>
                  </div>
                ))}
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
