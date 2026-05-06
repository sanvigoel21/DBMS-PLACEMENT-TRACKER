import { useState } from "react";
import { useParams, useLocation } from "wouter";
import {
  useGetStudent,
  useUpdateStudent,
  useGetStudentApplications,
  getGetStudentQueryKey,
  getGetStudentApplicationsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { ArrowLeft, Pencil, X, Check, ExternalLink } from "lucide-react";
import { format } from "date-fns";

const statusColors: Record<string, string> = {
  applied: "bg-blue-100 text-blue-800",
  shortlisted: "bg-purple-100 text-purple-800",
  interviewed: "bg-amber-100 text-amber-800",
  selected: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

const editSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  degree: z.string().min(1),
  department: z.string().min(1),
  graduationYear: z.coerce.number().int(),
  cgpa: z.coerce.number().min(0).max(10).optional(),
  resumeLink: z.string().url().optional().or(z.literal("")),
  placementStatus: z.enum(["placed", "unplaced", "in_progress"]),
});

type EditForm = z.infer<typeof editSchema>;

export default function StudentDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id, 10);
  const [, setLocation] = useLocation();
  const [editing, setEditing] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: student, isLoading } = useGetStudent(id, {
    query: { enabled: !!id, queryKey: getGetStudentQueryKey(id) },
  });

  const { data: applications, isLoading: isAppsLoading } = useGetStudentApplications(id, {
    query: { enabled: !!id, queryKey: getGetStudentApplicationsQueryKey(id) },
  });

  const updateStudent = useUpdateStudent({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetStudentQueryKey(id) });
        toast({ title: "Student updated" });
        setEditing(false);
      },
      onError: () => toast({ title: "Failed to update student", variant: "destructive" }),
    },
  });

  const form = useForm<EditForm>({
    resolver: zodResolver(editSchema),
    values: student ? {
      name: student.name,
      email: student.email,
      phone: student.phone ?? "",
      degree: student.degree,
      department: student.department,
      graduationYear: student.graduationYear,
      cgpa: student.cgpa ? parseFloat(String(student.cgpa)) : undefined,
      resumeLink: student.resumeLink ?? "",
      placementStatus: student.placementStatus as "placed" | "unplaced" | "in_progress",
    } : undefined,
  });

  const onSubmit = (values: EditForm) => {
    updateStudent.mutate({
      id,
      data: {
        ...values,
        phone: values.phone || undefined,
        resumeLink: values.resumeLink || undefined,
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

  if (!student) {
    return (
      <div className="max-w-4xl mx-auto text-center py-16">
        <p className="text-muted-foreground">Student not found</p>
        <Button className="mt-4" onClick={() => setLocation("/students")}>Back to Students</Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/students")} data-testid="button-back">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{student.name}</h1>
          <p className="text-muted-foreground text-sm">{student.email}</p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Student Details</CardTitle>
          {!editing ? (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)} data-testid="button-edit">
              <Pencil className="h-4 w-4 mr-2" />Edit
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button size="sm" onClick={form.handleSubmit(onSubmit)} disabled={updateStudent.isPending} data-testid="button-save">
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
                  <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem><FormLabel>Email</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem><FormLabel>Phone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="degree" render={({ field }) => (
                  <FormItem><FormLabel>Degree</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="department" render={({ field }) => (
                  <FormItem><FormLabel>Department</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="graduationYear" render={({ field }) => (
                  <FormItem><FormLabel>Graduation Year</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="cgpa" render={({ field }) => (
                  <FormItem><FormLabel>CGPA</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="placementStatus" render={({ field }) => (
                  <FormItem><FormLabel>Placement Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="unplaced">Unplaced</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="placed">Placed</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="resumeLink" render={({ field }) => (
                  <FormItem className="col-span-2"><FormLabel>Resume Link</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </form>
            </Form>
          ) : (
            <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-sm">
              <div><span className="text-muted-foreground">Degree</span><p className="font-medium mt-0.5">{student.degree}</p></div>
              <div><span className="text-muted-foreground">Department</span><p className="font-medium mt-0.5">{student.department}</p></div>
              <div><span className="text-muted-foreground">Graduation Year</span><p className="font-medium mt-0.5">{student.graduationYear}</p></div>
              <div><span className="text-muted-foreground">CGPA</span><p className="font-medium mt-0.5">{student.cgpa ?? "—"}</p></div>
              <div><span className="text-muted-foreground">Phone</span><p className="font-medium mt-0.5">{student.phone ?? "—"}</p></div>
              <div><span className="text-muted-foreground">Placement Status</span>
                <p className="mt-0.5">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
                    student.placementStatus === "placed" ? "bg-green-100 text-green-800 border-green-200" :
                    student.placementStatus === "in_progress" ? "bg-amber-100 text-amber-800 border-amber-200" :
                    "bg-gray-100 text-gray-700 border-gray-200"
                  }`}>{student.placementStatus === "in_progress" ? "In Progress" : student.placementStatus === "placed" ? "Placed" : "Unplaced"}</span>
                </p>
              </div>
              {student.resumeLink && (
                <div className="col-span-2">
                  <span className="text-muted-foreground">Resume</span>
                  <a href={student.resumeLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary font-medium mt-0.5 hover:underline">
                    View Resume <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Application History</CardTitle>
        </CardHeader>
        <CardContent>
          {isAppsLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : applications && applications.length > 0 ? (
            <div className="space-y-3">
              {applications.map((app) => (
                <div key={app.id} className="flex items-center justify-between py-3 border-b last:border-0" data-testid={`row-application-${app.id}`}>
                  <div>
                    <p className="font-medium">{app.opportunity.roleTitle}</p>
                    <p className="text-sm text-muted-foreground">{app.opportunity.company.name} · {app.opportunity.type === "full_time" ? "Full Time" : "Internship"}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusColors[app.status]}`}>
                      {app.status}
                    </span>
                    <span className="text-xs text-muted-foreground">{format(new Date(app.appliedAt), "MMM d, yyyy")}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">No applications yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
