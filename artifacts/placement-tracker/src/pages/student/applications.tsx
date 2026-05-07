import { useAuth } from "@/contexts/auth";
import { useListApplications } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, MapPin, Calendar } from "lucide-react";
import { format } from "date-fns";

const statusStyles: Record<string, { bg: string; text: string; label: string }> = {
  applied:     { bg: "bg-blue-100",   text: "text-blue-800",   label: "Applied" },
  shortlisted: { bg: "bg-yellow-100", text: "text-yellow-800", label: "Shortlisted" },
  interviewed: { bg: "bg-purple-100", text: "text-purple-800", label: "Interviewed" },
  selected:    { bg: "bg-green-100",  text: "text-green-800",  label: "Selected" },
  rejected:    { bg: "bg-red-100",    text: "text-red-800",    label: "Rejected" },
};

export default function StudentApplications() {
  const { user } = useAuth();

  const { data: applications, isLoading } = useListApplications(
    { studentId: user?.studentId ?? undefined },
    { query: { enabled: !!user?.studentId } }
  );

  const sorted = applications ? [...applications].reverse() : [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">My Applications</h1>
        <p className="text-muted-foreground mt-1">
          {applications ? `${applications.length} application${applications.length !== 1 ? "s" : ""}` : "Track your application progress"}
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : sorted.length > 0 ? (
        <div className="space-y-3">
          {sorted.map((app) => {
            const style = statusStyles[app.status] ?? statusStyles.applied;
            return (
              <Card key={app.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4 md:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="font-semibold">{app.opportunity.roleTitle}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${app.opportunity.type === "internship" ? "bg-blue-50 text-blue-700" : "bg-green-50 text-green-700"}`}>
                          {app.opportunity.type === "full_time" ? "Full Time" : "Internship"}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-muted-foreground">{app.opportunity.company.name}</p>
                      <div className="flex flex-wrap gap-3 mt-2">
                        {app.opportunity.package && (
                          <span className="text-xs text-primary font-semibold">{app.opportunity.package}</span>
                        )}
                        {app.opportunity.location && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />{app.opportunity.location}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />Applied {format(new Date(app.appliedAt), "MMM d, yyyy")}
                        </span>
                      </div>
                      {app.notes && (
                        <p className="text-xs text-muted-foreground mt-2 italic">{app.notes}</p>
                      )}
                    </div>
                    <div className="flex-shrink-0">
                      <span className={`text-xs px-3 py-1 rounded-full font-semibold ${style.bg} ${style.text}`}>
                        {style.label}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <FileText className="h-12 w-12 text-muted-foreground/40 mb-4" />
          <p className="text-muted-foreground font-medium">No applications yet</p>
          <p className="text-sm text-muted-foreground mt-1">Browse opportunities and start applying!</p>
        </div>
      )}
    </div>
  );
}
