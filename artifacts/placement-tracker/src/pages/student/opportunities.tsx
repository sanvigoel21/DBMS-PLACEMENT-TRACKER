import { useState } from "react";
import { useAuth } from "@/contexts/auth";
import {
  useListOpportunities,
  useListApplications,
  useCreateApplication,
  getListApplicationsQueryKey,
  getListOpportunitiesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Search, Briefcase, MapPin, Calendar, CheckCircle2 } from "lucide-react";

export default function StudentOpportunities() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const params: { search?: string; type?: "internship" | "full_time" } = {};
  if (search) params.search = search;
  if (typeFilter !== "all") params.type = typeFilter as "internship" | "full_time";

  const { data: opportunities, isLoading } = useListOpportunities(params, {
    query: { queryKey: getListOpportunitiesQueryKey(params) },
  });

  const { data: myApplications } = useListApplications(
    { studentId: user?.studentId ?? undefined },
    { query: { enabled: !!user?.studentId } }
  );

  const appliedOpportunityIds = new Set(myApplications?.map((a) => a.opportunityId) ?? []);

  const createApplication = useCreateApplication({
    mutation: {
      onSuccess: (_, vars) => {
        queryClient.invalidateQueries({ queryKey: getListApplicationsQueryKey() });
        toast({ title: "Applied successfully!" });
      },
      onError: () => toast({ title: "Failed to apply", variant: "destructive" }),
    },
  });

  const handleApply = (opportunityId: number) => {
    if (!user?.studentId) {
      toast({ title: "Your account is not linked to a student profile", variant: "destructive" });
      return;
    }
    createApplication.mutate({
      data: { studentId: user.studentId, opportunityId },
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Browse Opportunities</h1>
        <p className="text-muted-foreground mt-1">Explore and apply to available positions</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by role or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="internship">Internship</SelectItem>
            <SelectItem value="full_time">Full Time</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : opportunities && opportunities.length > 0 ? (
        <div className="space-y-3">
          {opportunities.map((opp) => {
            const alreadyApplied = appliedOpportunityIds.has(opp.id);
            return (
              <Card key={opp.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4 md:p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-semibold">{opp.roleTitle}</h3>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          opp.type === "internship" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800"
                        }`}>
                          {opp.type === "full_time" ? "Full Time" : "Internship"}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground font-medium">{opp.company.name}</p>
                      <div className="flex flex-wrap gap-3 mt-2">
                        {opp.package && <span className="text-sm font-semibold text-primary">{opp.package}</span>}
                        {opp.location && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />{opp.location}
                          </span>
                        )}
                        {opp.applicationDeadline && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3" />Deadline: {opp.applicationDeadline}
                          </span>
                        )}
                      </div>
                      {opp.eligibilityCriteria && (
                        <p className="text-xs text-muted-foreground mt-2 line-clamp-1">
                          <span className="font-medium">Eligibility:</span> {opp.eligibilityCriteria}
                        </p>
                      )}
                    </div>
                    <div className="flex-shrink-0">
                      {alreadyApplied ? (
                        <div className="flex items-center gap-1.5 text-green-600 text-sm font-medium">
                          <CheckCircle2 className="h-4 w-4" />
                          <span className="hidden sm:inline">Applied</span>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handleApply(opp.id)}
                          disabled={createApplication.isPending}
                        >
                          Apply
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Briefcase className="h-12 w-12 text-muted-foreground/40 mb-4" />
          <p className="text-muted-foreground font-medium">No opportunities found</p>
        </div>
      )}
    </div>
  );
}
