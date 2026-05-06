import { useState } from "react";
import {
  useListApplications,
  useCreateApplication,
  useUpdateApplication,
  useDeleteApplication,
  useListStudents,
  useListOpportunities,
  getListApplicationsQueryKey,
  getListStudentsQueryKey,
  getListOpportunitiesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Plus, FileText, Trash2 } from "lucide-react";
import { format } from "date-fns";

const statusColors: Record<string, string> = {
  applied: "bg-blue-100 text-blue-800 border-blue-200",
  shortlisted: "bg-purple-100 text-purple-800 border-purple-200",
  interviewed: "bg-amber-100 text-amber-800 border-amber-200",
  selected: "bg-green-100 text-green-800 border-green-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
};

const createApplicationSchema = z.object({
  studentId: z.coerce.number().int().min(1, "Student is required"),
  opportunityId: z.coerce.number().int().min(1, "Opportunity is required"),
  status: z.enum(["applied", "shortlisted", "interviewed", "selected", "rejected"]).default("applied"),
  notes: z.string().optional(),
});

type CreateApplicationForm = z.infer<typeof createApplicationSchema>;

export default function Applications() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const params: { status?: "applied" | "shortlisted" | "interviewed" | "selected" | "rejected" } = {};
  if (statusFilter !== "all") params.status = statusFilter as typeof params.status;

  const { data: applications, isLoading } = useListApplications(params, {
    query: { queryKey: getListApplicationsQueryKey(params) },
  });

  const { data: students } = useListStudents({}, {
    query: { queryKey: getListStudentsQueryKey({}) },
  });

  const { data: opportunities } = useListOpportunities({}, {
    query: { queryKey: getListOpportunitiesQueryKey({}) },
  });

  const createApplication = useCreateApplication({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListApplicationsQueryKey() });
        toast({ title: "Application created" });
        setOpen(false);
        form.reset();
      },
      onError: () => toast({ title: "Failed to create application", variant: "destructive" }),
    },
  });

  const updateApplication = useUpdateApplication({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListApplicationsQueryKey() });
        toast({ title: "Application status updated" });
      },
      onError: () => toast({ title: "Failed to update status", variant: "destructive" }),
    },
  });

  const deleteApplication = useDeleteApplication({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListApplicationsQueryKey() });
        toast({ title: "Application deleted" });
      },
      onError: () => toast({ title: "Failed to delete application", variant: "destructive" }),
    },
  });

  const form = useForm<CreateApplicationForm>({
    resolver: zodResolver(createApplicationSchema),
    defaultValues: { status: "applied", notes: "" },
  });

  const onSubmit = (values: CreateApplicationForm) => {
    createApplication.mutate({
      data: {
        studentId: values.studentId,
        opportunityId: values.opportunityId,
        status: values.status,
        notes: values.notes || undefined,
      },
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Applications</h1>
          <p className="text-muted-foreground mt-1">Track and manage placement applications</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-application">
              <Plus className="h-4 w-4 mr-2" />New Application
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>New Application</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="studentId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Student</FormLabel>
                    <Select onValueChange={(v) => field.onChange(parseInt(v, 10))} value={field.value ? String(field.value) : ""}>
                      <FormControl>
                        <SelectTrigger data-testid="select-student">
                          <SelectValue placeholder="Select student" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {students?.map((s) => (
                          <SelectItem key={s.id} value={String(s.id)}>{s.name} — {s.department}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="opportunityId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Opportunity</FormLabel>
                    <Select onValueChange={(v) => field.onChange(parseInt(v, 10))} value={field.value ? String(field.value) : ""}>
                      <FormControl>
                        <SelectTrigger data-testid="select-opportunity">
                          <SelectValue placeholder="Select opportunity" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {opportunities?.map((o) => (
                          <SelectItem key={o.id} value={String(o.id)}>
                            {o.roleTitle} at {o.company.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="status" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Initial Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-status">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="applied">Applied</SelectItem>
                        <SelectItem value="shortlisted">Shortlisted</SelectItem>
                        <SelectItem value="interviewed">Interviewed</SelectItem>
                        <SelectItem value="selected">Selected</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="notes" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (optional)</FormLabel>
                    <FormControl><Input placeholder="Add notes..." {...field} data-testid="input-notes" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={createApplication.isPending} data-testid="button-submit-application">
                    {createApplication.isPending ? "Creating..." : "Create Application"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48" data-testid="select-status-filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="applied">Applied</SelectItem>
            <SelectItem value="shortlisted">Shortlisted</SelectItem>
            <SelectItem value="interviewed">Interviewed</SelectItem>
            <SelectItem value="selected">Selected</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        {statusFilter !== "all" && (
          <Button variant="ghost" size="sm" onClick={() => setStatusFilter("all")}>Clear filter</Button>
        )}
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : applications && applications.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/40">
                    <th className="text-left font-medium px-6 py-3 text-muted-foreground">Student</th>
                    <th className="text-left font-medium px-4 py-3 text-muted-foreground">Role</th>
                    <th className="text-left font-medium px-4 py-3 text-muted-foreground">Company</th>
                    <th className="text-left font-medium px-4 py-3 text-muted-foreground">Applied</th>
                    <th className="text-left font-medium px-4 py-3 text-muted-foreground">Status</th>
                    <th className="text-right font-medium px-6 py-3 text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors" data-testid={`row-application-${app.id}`}>
                      <td className="px-6 py-3">
                        <div className="font-medium">{app.student.name}</div>
                        <div className="text-xs text-muted-foreground">{app.student.department}</div>
                      </td>
                      <td className="px-4 py-3 font-medium">{app.opportunity.roleTitle}</td>
                      <td className="px-4 py-3 text-muted-foreground">{app.opportunity.company.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {format(new Date(app.appliedAt), "MMM d, yyyy")}
                      </td>
                      <td className="px-4 py-3">
                        <Select
                          value={app.status}
                          onValueChange={(status) => updateApplication.mutate({ id: app.id, data: { status: status as "applied" | "shortlisted" | "interviewed" | "selected" | "rejected" } })}
                        >
                          <SelectTrigger className={`w-36 h-7 text-xs font-medium border ${statusColors[app.status]}`} data-testid={`select-status-${app.id}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="applied">Applied</SelectItem>
                            <SelectItem value="shortlisted">Shortlisted</SelectItem>
                            <SelectItem value="interviewed">Interviewed</SelectItem>
                            <SelectItem value="selected">Selected</SelectItem>
                            <SelectItem value="rejected">Rejected</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="px-6 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => deleteApplication.mutate({ id: app.id })}
                          data-testid={`button-delete-application-${app.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <FileText className="h-12 w-12 text-muted-foreground/40 mb-4" />
              <p className="text-muted-foreground font-medium">No applications found</p>
              <p className="text-sm text-muted-foreground mt-1">Create an application to start tracking</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
