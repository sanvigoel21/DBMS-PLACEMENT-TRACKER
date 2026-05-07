import { useAuth } from "@/contexts/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Mail, Phone, Link as LinkIcon, BookOpen, Award } from "lucide-react";

const statusBadge: Record<string, { label: string; className: string }> = {
  placed:      { label: "Placed",      className: "bg-green-100 text-green-800 border-green-200" },
  unplaced:    { label: "Unplaced",    className: "bg-slate-100 text-slate-700 border-slate-200" },
  in_progress: { label: "In Progress", className: "bg-yellow-100 text-yellow-800 border-yellow-200" },
};

export default function StudentProfile() {
  const { user } = useAuth();
  const student = user?.student;

  if (!student) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center text-muted-foreground">
        <GraduationCap className="h-12 w-12 mx-auto mb-4 opacity-40" />
        <p>Your account is not linked to a student profile.</p>
        <p className="text-sm mt-1">Please contact your placement administrator.</p>
      </div>
    );
  }

  const status = statusBadge[student.placementStatus] ?? statusBadge.unplaced;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground mt-1">Your student information on record</p>
      </div>

      {/* Profile header */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-xl font-bold text-primary">{student.name.charAt(0).toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold">{student.name}</h2>
              <p className="text-sm text-muted-foreground">{student.department} · {student.degree}</p>
              <div className="mt-2">
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${status.className}`}>
                  {status.label}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Details */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Contact & Academic Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-lg"><Mail className="h-4 w-4 text-muted-foreground" /></div>
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="text-sm font-medium break-all">{student.email}</p>
              </div>
            </div>
            {student.phone && (
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg"><Phone className="h-4 w-4 text-muted-foreground" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="text-sm font-medium">{student.phone}</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-lg"><GraduationCap className="h-4 w-4 text-muted-foreground" /></div>
              <div>
                <p className="text-xs text-muted-foreground">Graduation Year</p>
                <p className="text-sm font-medium">{student.graduationYear}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-muted rounded-lg"><BookOpen className="h-4 w-4 text-muted-foreground" /></div>
              <div>
                <p className="text-xs text-muted-foreground">Department</p>
                <p className="text-sm font-medium">{student.department}</p>
              </div>
            </div>
            {student.cgpa && (
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg"><Award className="h-4 w-4 text-muted-foreground" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">CGPA</p>
                  <p className="text-sm font-medium">{student.cgpa}</p>
                </div>
              </div>
            )}
            {student.resumeLink && (
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg"><LinkIcon className="h-4 w-4 text-muted-foreground" /></div>
                <div>
                  <p className="text-xs text-muted-foreground">Resume</p>
                  <a href={student.resumeLink} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline">View Resume</a>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-center text-muted-foreground">
        To update your profile, contact your placement administrator.
      </p>
    </div>
  );
}
