import { useState } from "react";
import { useParams, useLocation } from "wouter";
import {
  useGetOpportunity,
  useUpdateOpportunity,
  useListCompanies,
  getGetOpportunityQueryKey,
  getListCompaniesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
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
import { ArrowLeft, Pencil, X, Check, Calendar, MapPin, Package } from "lucide-react";

const editSchema = z.object({
  companyId: z.coerce.number().int().min(1),
  roleTitle: z.string().min(1),
  type: z.enum(["internship", "full_time"]),
  package: z.string().optional(),
  location: z.string().optional(),
  applicationDeadline: z.string().optional(),
  eligibilityCriteria: z.string().optional(),
  description: z.string().optional(),
});

type EditForm = z.infer<typeof editSchema>;

export default function OpportunityDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id, 10);
  const [, setLocation] = useLocation();
  const [editing, setEditing] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: opp, isLoading } = useGetOpportunity(id, {
    query: { enabled: !!id, queryKey: getGetOpportunityQueryKey(id) },
  });

  const { data: companies } = useListCompanies({}, {
    query: { queryKey: getListCompaniesQueryKey({}) },
  });

  const updateOpportunity = useUpdateOpportunity({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetOpportunityQueryKey(id) });
        toast({ title: "Opportunity updated" });
        setEditing(false);
      },
      onError: () => toast({ title: "Failed to update opportunity", variant: "destructive" }),
    },
  });

  const form = useForm<EditForm>({
    resolver: zodResolver(editSchema),
    values: opp ? {
      companyId: opp.companyId,
      roleTitle: opp.roleTitle,
      type: opp.type as "internship" | "full_time",
      package: opp.package ?? "",
      location: opp.location ?? "",
      applicationDeadline: opp.applicationDeadline ?? "",
      eligibilityCriteria: opp.eligibilityCriteria ?? "",
      description: opp.description ?? "",
    } : undefined,
  });

  const onSubmit = (values: EditForm) => {
    updateOpportunity.mutate({
      id,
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

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!opp) {
    return (
      <div className="max-w-4xl mx-auto text-center py-16">
        <p className="text-muted-foreground">Opportunity not found</p>
        <Button className="mt-4" onClick={() => setLocation("/opportunities")}>Back</Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/opportunities")} data-testid="button-back">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">{opp.roleTitle}</h1>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
              opp.type === "internship" ? "bg-blue-100 text-blue-800 border-blue-200" : "bg-green-100 text-green-800 border-green-200"
            }`}>
              {opp.type === "full_time" ? "Full Time" : "Internship"}
            </span>
          </div>
          <p className="text-muted-foreground text-sm">{opp.company.name}</p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Opportunity Details</CardTitle>
          {!editing ? (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)} data-testid="button-edit">
              <Pencil className="h-4 w-4 mr-2" />Edit
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button size="sm" onClick={form.handleSubmit(onSubmit)} disabled={updateOpportunity.isPending} data-testid="button-save">
                <Check className="h-4 w-4 mr-2" />Save
              </Button>
              <Button variant="outline" size="sm" onClick={() => setEditing(false)} data-testid="button-cancel">
                <X className="h-4 w-4 mr-2" />Cancel
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {editing ? (
            <Form {...form}>
              <form className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="companyId" render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Company</FormLabel>
                    <Select onValueChange={(v) => field.onChange(parseInt(v, 10))} value={String(field.value)}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        {companies?.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="roleTitle" render={({ field }) => (
                  <FormItem className="col-span-2"><FormLabel>Role Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="type" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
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
                  <FormItem><FormLabel>Package</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="location" render={({ field }) => (
                  <FormItem><FormLabel>Location</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="applicationDeadline" render={({ field }) => (
                  <FormItem><FormLabel>Deadline</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="eligibilityCriteria" render={({ field }) => (
                  <FormItem className="col-span-2"><FormLabel>Eligibility Criteria</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem className="col-span-2"><FormLabel>Description</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </form>
            </Form>
          ) : (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                <div>
                  <span className="text-muted-foreground">Company</span>
                  <p className="font-medium mt-0.5">{opp.company.name}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Industry</span>
                  <p className="font-medium mt-0.5">{opp.company.industry}</p>
                </div>
                {opp.package && (
                  <div>
                    <span className="text-muted-foreground flex items-center gap-1"><Package className="h-3.5 w-3.5" />Package</span>
                    <p className="font-medium mt-0.5 text-primary">{opp.package}</p>
                  </div>
                )}
                {opp.location && (
                  <div>
                    <span className="text-muted-foreground flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />Location</span>
                    <p className="font-medium mt-0.5">{opp.location}</p>
                  </div>
                )}
                {opp.applicationDeadline && (
                  <div>
                    <span className="text-muted-foreground flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />Deadline</span>
                    <p className="font-medium mt-0.5">{opp.applicationDeadline}</p>
                  </div>
                )}
              </div>
              {opp.eligibilityCriteria && (
                <div>
                  <span className="text-muted-foreground">Eligibility Criteria</span>
                  <p className="mt-0.5">{opp.eligibilityCriteria}</p>
                </div>
              )}
              {opp.description && (
                <div>
                  <span className="text-muted-foreground">Description</span>
                  <p className="mt-0.5">{opp.description}</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
