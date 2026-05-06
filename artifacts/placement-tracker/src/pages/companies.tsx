import { useState } from "react";
import { Link } from "wouter";
import {
  useListCompanies,
  useCreateCompany,
  useDeleteCompany,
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
import { Plus, Search, Building2, Trash2, Globe } from "lucide-react";

const createCompanySchema = z.object({
  name: z.string().min(1, "Company name is required"),
  industry: z.string().min(1, "Industry is required"),
  website: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  location: z.string().optional(),
  hrContactName: z.string().optional(),
  hrContactEmail: z.string().email("Must be a valid email").optional().or(z.literal("")),
});

type CreateCompanyForm = z.infer<typeof createCompanySchema>;

export default function Companies() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const params = search ? { search } : {};
  const { data: companies, isLoading } = useListCompanies(params, {
    query: { queryKey: getListCompaniesQueryKey(params) },
  });

  const createCompany = useCreateCompany({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCompaniesQueryKey() });
        toast({ title: "Company added successfully" });
        setOpen(false);
        form.reset();
      },
      onError: () => toast({ title: "Failed to add company", variant: "destructive" }),
    },
  });

  const deleteCompany = useDeleteCompany({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCompaniesQueryKey() });
        toast({ title: "Company removed" });
      },
      onError: () => toast({ title: "Failed to remove company", variant: "destructive" }),
    },
  });

  const form = useForm<CreateCompanyForm>({
    resolver: zodResolver(createCompanySchema),
    defaultValues: { name: "", industry: "", website: "", location: "", hrContactName: "", hrContactEmail: "" },
  });

  const onSubmit = (values: CreateCompanyForm) => {
    createCompany.mutate({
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

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Companies</h1>
          <p className="text-muted-foreground mt-1">Manage partner companies and recruiters</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-company">
              <Plus className="h-4 w-4 mr-2" />Add Company
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Add New Company</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem className="col-span-2"><FormLabel>Company Name</FormLabel><FormControl><Input placeholder="Google" {...field} data-testid="input-company-name" /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="industry" render={({ field }) => (
                    <FormItem><FormLabel>Industry</FormLabel><FormControl><Input placeholder="Technology" {...field} data-testid="input-industry" /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="location" render={({ field }) => (
                    <FormItem><FormLabel>Location</FormLabel><FormControl><Input placeholder="Bangalore, India" {...field} data-testid="input-location" /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="website" render={({ field }) => (
                    <FormItem className="col-span-2"><FormLabel>Website</FormLabel><FormControl><Input placeholder="https://company.com" {...field} data-testid="input-website" /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="hrContactName" render={({ field }) => (
                    <FormItem><FormLabel>HR Contact Name</FormLabel><FormControl><Input placeholder="Priya Sharma" {...field} data-testid="input-hr-name" /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="hrContactEmail" render={({ field }) => (
                    <FormItem><FormLabel>HR Contact Email</FormLabel><FormControl><Input placeholder="hr@company.com" {...field} data-testid="input-hr-email" /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={createCompany.isPending} data-testid="button-submit-company">
                    {createCompany.isPending ? "Adding..." : "Add Company"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search companies or industry..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          data-testid="input-search-companies"
        />
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-36 rounded-xl" />)}
        </div>
      ) : companies && companies.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {companies.map((company) => (
            <Card key={company.id} className="hover:shadow-md transition-shadow" data-testid={`card-company-${company.id}`}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{company.name}</h3>
                    <p className="text-sm text-muted-foreground mt-0.5">{company.industry}</p>
                    {company.location && <p className="text-xs text-muted-foreground mt-1">{company.location}</p>}
                  </div>
                  <Building2 className="h-8 w-8 text-primary/20 flex-shrink-0 ml-2" />
                </div>
                {company.hrContactName && (
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-xs text-muted-foreground">HR Contact</p>
                    <p className="text-sm font-medium">{company.hrContactName}</p>
                  </div>
                )}
                <div className="flex items-center justify-between mt-3 pt-3 border-t">
                  <div className="flex gap-2">
                    {company.website && (
                      <a href={company.website} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="icon" className="h-7 w-7" data-testid={`link-website-${company.id}`}>
                          <Globe className="h-3.5 w-3.5" />
                        </Button>
                      </a>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/companies/${company.id}`}>
                      <Button variant="ghost" size="sm" className="h-7" data-testid={`link-company-${company.id}`}>View</Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      onClick={() => deleteCompany.mutate({ id: company.id })}
                      data-testid={`button-delete-company-${company.id}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Building2 className="h-12 w-12 text-muted-foreground/40 mb-4" />
          <p className="text-muted-foreground font-medium">No companies found</p>
          <p className="text-sm text-muted-foreground mt-1">Add a company to get started</p>
        </div>
      )}
    </div>
  );
}
