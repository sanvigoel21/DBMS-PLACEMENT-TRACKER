import { useState } from "react";
import { useParams, useLocation, Link } from "wouter";
import {
  useGetCompany,
  useUpdateCompany,
  useGetCompanyOpportunities,
  getGetCompanyQueryKey,
  getGetCompanyOpportunitiesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
import { ArrowLeft, Pencil, X, Check, Globe } from "lucide-react";

const editSchema = z.object({
  name: z.string().min(1),
  industry: z.string().min(1),
  website: z.string().url().optional().or(z.literal("")),
  location: z.string().optional(),
  hrContactName: z.string().optional(),
  hrContactEmail: z.string().email().optional().or(z.literal("")),
});

type EditForm = z.infer<typeof editSchema>;

export default function CompanyDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id, 10);
  const [, setLocation] = useLocation();
  const [editing, setEditing] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: company, isLoading } = useGetCompany(id, {
    query: { enabled: !!id, queryKey: getGetCompanyQueryKey(id) },
  });

  const { data: opportunities, isLoading: isOppLoading } = useGetCompanyOpportunities(id, {
    query: { enabled: !!id, queryKey: getGetCompanyOpportunitiesQueryKey(id) },
  });

  const updateCompany = useUpdateCompany({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCompanyQueryKey(id) });
        toast({ title: "Company updated" });
        setEditing(false);
      },
      onError: () => toast({ title: "Failed to update company", variant: "destructive" }),
    },
  });

  const form = useForm<EditForm>({
    resolver: zodResolver(editSchema),
    values: company ? {
      name: company.name,
      industry: company.industry,
      website: company.website ?? "",
      location: company.location ?? "",
      hrContactName: company.hrContactName ?? "",
      hrContactEmail: company.hrContactEmail ?? "",
    } : undefined,
  });

  const onSubmit = (values: EditForm) => {
    updateCompany.mutate({
      id,
      data: {
        name: values.name,
        industry: values.industry,
        website: values.website || undefined,
        location: values.location || undefined,
        hrContactName: values.hrContactName || undefined,
        hrContactEmail: values.hrContactEmail || undefined,
      },
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="max-w-4xl mx-auto text-center py-16">
        <p className="text-muted-foreground">Company not found</p>
        <Button className="mt-4" onClick={() => setLocation("/companies")}>Back to Companies</Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/companies")} data-testid="button-back">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{company.name}</h1>
          <p className="text-muted-foreground text-sm">{company.industry}</p>
        </div>
        {company.website && (
          <a href={company.website} target="_blank" rel="noopener noreferrer" className="ml-auto">
            <Button variant="outline" size="sm">
              <Globe className="h-4 w-4 mr-2" />Website
            </Button>
          </a>
        )}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Company Details</CardTitle>
          {!editing ? (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)} data-testid="button-edit">
              <Pencil className="h-4 w-4 mr-2" />Edit
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button size="sm" onClick={form.handleSubmit(onSubmit)} disabled={updateCompany.isPending} data-testid="button-save">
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
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem className="col-span-2"><FormLabel>Company Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="industry" render={({ field }) => (
                  <FormItem><FormLabel>Industry</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="location" render={({ field }) => (
                  <FormItem><FormLabel>Location</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="website" render={({ field }) => (
                  <FormItem className="col-span-2"><FormLabel>Website</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="hrContactName" render={({ field }) => (
                  <FormItem><FormLabel>HR Contact Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="hrContactEmail" render={({ field }) => (
                  <FormItem><FormLabel>HR Contact Email</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </form>
            </Form>
          ) : (
            <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-sm">
              <div><span className="text-muted-foreground">Industry</span><p className="font-medium mt-0.5">{company.industry}</p></div>
              <div><span className="text-muted-foreground">Location</span><p className="font-medium mt-0.5">{company.location ?? "—"}</p></div>
              <div><span className="text-muted-foreground">HR Contact</span><p className="font-medium mt-0.5">{company.hrContactName ?? "—"}</p></div>
              <div><span className="text-muted-foreground">HR Email</span><p className="font-medium mt-0.5">{company.hrContactEmail ?? "—"}</p></div>
              {company.website && (
                <div className="col-span-2">
                  <span className="text-muted-foreground">Website</span>
                  <a href={company.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary font-medium mt-0.5 hover:underline">
                    {company.website} <Globe className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Opportunities</CardTitle>
        </CardHeader>
        <CardContent>
          {isOppLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : opportunities && opportunities.length > 0 ? (
            <div className="space-y-3">
              {opportunities.map((opp) => (
                <div key={opp.id} className="flex items-center justify-between py-3 border-b last:border-0" data-testid={`row-opportunity-${opp.id}`}>
                  <div>
                    <p className="font-medium">{opp.roleTitle}</p>
                    <p className="text-sm text-muted-foreground">
                      {opp.type === "full_time" ? "Full Time" : "Internship"}
                      {opp.package && ` · ${opp.package}`}
                      {opp.location && ` · ${opp.location}`}
                    </p>
                  </div>
                  <Link href={`/opportunities/${opp.id}`}>
                    <Button variant="ghost" size="sm" data-testid={`link-opportunity-${opp.id}`}>View</Button>
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">No opportunities listed yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
