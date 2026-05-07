import { useState } from "react";
import { useAuth } from "@/contexts/auth";
import {
  useGetCompanyOpportunities,
  useListApplications,
  useUpdateApplication,
  getListApplicationsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Users, GraduationCap, Mail, Phone } from "lucide-react";
import { format } from "date-fns";

const STATUSES = ["applied", "shortlisted", "interviewed", "selected", "rejected"] as const;

const statusStyles: Record<string, string> = {
  applied:     "bg-blue-100 text-blue-800",
  shortlisted: "bg-yellow-100 text-yellow-800",
  interviewed: "bg-purple-100 text-purple-800",
  selected:    "bg-green-100 text-green-800",
  rejected:    "bg-red-100 text-red-800",
};

export default function CompanyApplicants() {
  const { user } = useAuth();
  const companyId = user?.companyId;
  const [opportunityFilter, setOpportunityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: opportunities } = useGetCompanyOpportunities(
    { id: companyId! },
    { query: { enabled: !!companyId } }
  );

  const oppIds = opportunities?.map((o) => o.id) ?? [];

  const { data: allApplications, isLoading } = useListApplications(
    {},
    { query: { enabled: oppIds.length > 0 } }
  );

  const updateApplication = useUpdateApplication({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListApplicationsQueryKey() });
        toast({ title: "Status updated" });
      },
      onError: () => toast({ title: "Failed to update status", variant: "destructive" }),
    },
  });

  const myApplications = allApplications?.filter((a) => oppIds.includes(a.opportunityId)) ?? [];

  const filtered = myApplications.filter((a) => {
    if (opportunityFilter !== "all" && String(a.opportunityId) !== opportunityFilter) return false;
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    return true;
  });

  const sorted = [...filtered].reverse();

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Applicants</h1>
        <p className="text-muted-foreground mt-1">Review and manage candidates</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={opportunityFilter} onValueChange={setOpportunityFilter}>
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue placeholder="All Opportunities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Opportunities</SelectItem>
            {opportunities?.map((o) => (
              <SelectItem key={o.id} value={String(o.id)}>{o.roleTitle}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="ml-auto text-sm text-muted-foreground flex items-center">
          {sorted.length} applicant{sorted.length !== 1 ? "s" : ""}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
      ) : sorted.length > 0 ? (
        <div className="space-y-3">
          {sorted.map((app) => (
            <Card key={app.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-4 md:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm font-bold text-primary">{app.student.name.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{app.student.name}</p>
                      <p className="text-xs text-muted-foreground">{app.student.department} · {app.student.degree}</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        <span className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" />{app.student.email}</span>
                        {app.student.phone && <span className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" />{app.student.phone}</span>}
                        {app.student.cgpa && <span className="text-xs text-muted-foreground flex items-center gap-1"><GraduationCap className="h-3 w-3" />CGPA: {app.student.cgpa}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-row sm:flex-col items-center sm:items-end gap-2 flex-shrink-0">
                    <div className="flex-1 sm:flex-none">
                      <p className="text-xs text-muted-foreground font-medium">{app.opportunity.roleTitle}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(app.appliedAt), "MMM d, yyyy")}</p>
                    </div>
                    <Select
                      value={app.status}
                      onValueChange={(val) =>
                        updateApplication.mutate({ id: app.id, data: { status: val as typeof STATUSES[number] } })
                      }
                    >
                      <SelectTrigger className={`w-36 text-xs h-8 font-medium ${statusStyles[app.status] ?? ""} border-0`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUSES.map((s) => (
                          <SelectItem key={s} value={s} className="capitalize text-xs">{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Users className="h-12 w-12 text-muted-foreground/40 mb-4" />
          <p className="text-muted-foreground font-medium">No applicants found</p>
        </div>
      )}
    </div>
  );
}
