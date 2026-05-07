import { useState } from "react";
import { useAuth } from "@/contexts/auth";
import {
  useGetCompanyOpportunities,
  useCreateOpportunity,
  useDeleteOpportunity,
  getListOpportunitiesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { Plus, Briefcase, Trash2, MapPin, Calendar } from "lucide-react";

const schema = z.object({
  roleTitle: z.string().min(1, "Role title is required"),
  type: z.enum(["internship", "full_time"]),
  package: z.string().optional(),
  location: z.string().optional(),
  applicationDeadline: z.string().optional(),
  eligibilityCriteria: z.string().optional(),
  description: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function CompanyOpportunities() {
  const { user } = useAuth();
  const companyId = user?.companyId;
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: opportunities, isLoading } = useGetCompanyOpportunities(
    { id: companyId! },
    { query: { enabled: !!companyId } }
  );

  const createOpportunity = useCreateOpportunity({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOpportunitiesQueryKey() });
        queryClient.invalidateQueries({ queryKey: [`/api/companies/${companyId}/opportunities`] });
        toast({ title: "Opportunity posted!" });
        setOpen(false);
        form.reset();
      },
      onError: () => toast({ title: "Failed to post opportunity", variant: "destructive" }),
    },
  });

  const deleteOpportunity = useDeleteOpportunity({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOpportunitiesQueryKey() });
        queryClient.invalidateQueries({ queryKey: [`/api/companies/${companyId}/opportunities`] });
        toast({ title: "Opportunity removed" });
      },
      onError: () => toast({ title: "Failed to remove", variant: "destructive" }),
    },
  });

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { roleTitle: "", type: "full_time", package: "", location: "", eligibilityCriteria: "", description: "" },
  });

  const onSubmit = (values: FormData) => {
    if (!companyId) return;
    createOpportunity.mutate({
      data: {
        companyId,
        roleTitle: values.roleTitle,
        type: values.type,
        package: values.package || undefined,
        location: values.location || undefined,
        applicationDeadline: values.applicationDeadline || undefined,
        eligibilityCriteria: values.eligibilityCriteria || undefined,
        description: values.description || undefined,
      },
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Our Opportunities</h1>
          <p className="text-muted-foreground mt-1">Post and manage job openings</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5 flex-shrink-0">
              <Plus className="h-4 w-4" />Post Role
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Post a New Opportunity</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="roleTitle" render={({ field }) => (
                    <FormItem className="col-span-2"><FormLabel>Role Title *</FormLabel><FormControl><Input placeholder="Software Engineer" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="type" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="internship">Internship</SelectItem>
                          <SelectItem value="full_time">Full Time</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="package" render={({ field }) => (
                    <FormItem><FormLabel>Package / Stipend</FormLabel><FormControl><Input placeholder="₹8 LPA" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="location" render={({ field }) => (
                    <FormItem><FormLabel>Location</FormLabel><FormControl><Input placeholder="Bangalore" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="applicationDeadline" render={({ field }) => (
                    <FormItem><FormLabel>Deadline</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="eligibilityCriteria" render={({ field }) => (
                    <FormItem className="col-span-2"><FormLabel>Eligibility Criteria</FormLabel><FormControl><Input placeholder="CGPA >= 7.5, CS/IT only" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem className="col-span-2"><FormLabel>Description</FormLabel><FormControl><Input placeholder="Brief role description..." {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={createOpportunity.isPending}>
                    {createOpportunity.isPending ? "Posting..." : "Post Opportunity"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
      ) : opportunities && opportunities.length > 0 ? (
        <div className="space-y-3">
          {opportunities.map((opp) => (
            <Card key={opp.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-4 md:p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-semibold">{opp.roleTitle}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${opp.type === "internship" ? "bg-blue-100 text-blue-800" : "bg-green-100 text-green-800"}`}>
                        {opp.type === "full_time" ? "Full Time" : "Internship"}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-3 mt-1.5">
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
                      <p className="text-xs text-muted-foreground mt-1.5">
                        <span className="font-medium">Eligibility:</span> {opp.eligibilityCriteria}
                      </p>
                    )}
                    {opp.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{opp.description}</p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
                    onClick={() => deleteOpportunity.mutate({ id: opp.id })}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Briefcase className="h-12 w-12 text-muted-foreground/40 mb-4" />
          <p className="text-muted-foreground font-medium">No opportunities posted yet</p>
          <p className="text-sm text-muted-foreground mt-1">Click "Post Role" to add your first opportunity</p>
        </div>
      )}
    </div>
  );
}
