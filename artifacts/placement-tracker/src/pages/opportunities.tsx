import { useState } from "react";
import { Link } from "wouter";
import {
  useListOpportunities,
  useCreateOpportunity,
  useDeleteOpportunity,
  useListCompanies,
  getListOpportunitiesQueryKey,
  getListCompaniesQueryKey,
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
import { Plus, Search, Briefcase, Trash2, Calendar, MapPin } from "lucide-react";

const createOpportunitySchema = z.object({
  companyId: z.coerce.number().int().min(1, "Company is required"),
  roleTitle: z.string().min(1, "Role title is required"),
  type: z.enum(["internship", "full_time"]),
  package: z.string().optional(),
  location: z.string().optional(),
  applicationDeadline: z.string().optional(),
  eligibilityCriteria: z.string().optional(),
  description: z.string().optional(),
});

type CreateOpportunityForm = z.infer<typeof createOpportunitySchema>;

export default function Opportunities() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const params: { search?: string; type?: "internship" | "full_time" } = {};
  if (search) params.search = search;
  if (typeFilter !== "all") params.type = typeFilter as "internship" | "full_time";

  const { data: opportunities, isLoading } = useListOpportunities(params, {
    query: { queryKey: getListOpportunitiesQueryKey(params) },
  });

  const { data: companies } = useListCompanies({}, {
    query: { queryKey: getListCompaniesQueryKey({}) },
  });

  const createOpportunity = useCreateOpportunity({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOpportunitiesQueryKey() });
        toast({ title: "Opportunity created" });
        setOpen(false);
        form.reset();
      },
      onError: () => toast({ title: "Failed to create opportunity", variant: "destructive" }),
    },
  });

  const deleteOpportunity = useDeleteOpportunity({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListOpportunitiesQueryKey() });
        toast({ title: "Opportunity deleted" });
      },
      onError: () => toast({ title: "Failed to delete opportunity", variant: "destructive" }),
    },
  });

  const form = useForm<CreateOpportunityForm>({
    resolver: zodResolver(createOpportunitySchema),
    defaultValues: { roleTitle: "", type: "full_time", package: "", location: "", eligibilityCriteria: "", description: "" },
  });

  const onSubmit = (values: CreateOpportunityForm) => {
    createOpportunity.mutate({
      data: {
        companyId: values.companyId,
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
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Opportunities</h1>
          <p className="text-muted-foreground mt-1">Internships and full-time job openings</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-opportunity">
              <Plus className="h-4 w-4 mr-2" />Add Opportunity
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>New Opportunity</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="companyId" render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>Company</FormLabel>
                      <Select onValueChange={(v) => field.onChange(parseInt(v, 10))} value={field.value ? String(field.value) : ""}>
                        <FormControl>
                          <SelectTrigger data-testid="select-company">
                            <SelectValue placeholder="Select company" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {companies?.map((c) => (
                            <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="roleTitle" render={({ field }) => (
                    <FormItem className="col-span-2"><FormLabel>Role Title</FormLabel><FormControl><Input placeholder="Software Engineer" {...field} data-testid="input-role-title" /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="type" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-type">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="internship">Internship</SelectItem>
                          <SelectItem value="full_time">Full Time</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="package" render={({ field }) => (
                    <FormItem><FormLabel>Package / Stipend</FormLabel><FormControl><Input placeholder="₹8 LPA" {...field} data-testid="input-package" /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="location" render={({ field }) => (
                    <FormItem><FormLabel>Location</FormLabel><FormControl><Input placeholder="Bangalore" {...field} data-testid="input-location" /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="applicationDeadline" render={({ field }) => (
                    <FormItem><FormLabel>Application Deadline</FormLabel><FormControl><Input type="date" {...field} data-testid="input-deadline" /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="eligibilityCriteria" render={({ field }) => (
                    <FormItem className="col-span-2"><FormLabel>Eligibility Criteria</FormLabel><FormControl><Input placeholder="CGPA >= 7.5, CS/IT branch" {...field} data-testid="input-eligibility" /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem className="col-span-2"><FormLabel>Description</FormLabel><FormControl><Input placeholder="Brief description of the role..." {...field} data-testid="input-description" /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={createOpportunity.isPending} data-testid="button-submit-opportunity">
                    {createOpportunity.isPending ? "Creating..." : "Create"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by role or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-search-opportunities"
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-44" data-testid="select-type-filter">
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
          {Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      ) : opportunities && opportunities.length > 0 ? (
        <div className="space-y-3">
          {opportunities.map((opp) => (
            <Card key={opp.id} className="hover:shadow-sm transition-shadow" data-testid={`card-opportunity-${opp.id}`}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{opp.roleTitle}</h3>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
                        opp.type === "internship" ? "bg-blue-100 text-blue-800 border-blue-200" : "bg-green-100 text-green-800 border-green-200"
                      }`}>
                        {opp.type === "full_time" ? "Full Time" : "Internship"}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">{opp.company.name}</p>
                    <div className="flex flex-wrap gap-4 mt-2">
                      {opp.package && <span className="text-sm font-medium text-primary">{opp.package}</span>}
                      {opp.location && (
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />{opp.location}
                        </span>
                      )}
                      {opp.applicationDeadline && (
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />Deadline: {opp.applicationDeadline}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Link href={`/opportunities/${opp.id}`}>
                      <Button variant="outline" size="sm" data-testid={`link-opportunity-${opp.id}`}>View</Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => deleteOpportunity.mutate({ id: opp.id })}
                      data-testid={`button-delete-opportunity-${opp.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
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
