import { Router, type IRouter } from "express";
import { eq, ilike, or, and, SQL } from "drizzle-orm";
import { db, studentsTable, applicationsTable, opportunitiesTable, companiesTable } from "@workspace/db";
import {
  ListStudentsQueryParams,
  CreateStudentBody,
  GetStudentParams,
  UpdateStudentBody,
  UpdateStudentParams,
  DeleteStudentParams,
  GetStudentApplicationsParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

type StudentRow = typeof studentsTable.$inferSelect;
const normalizeStudent = (s: StudentRow) => ({
  ...s,
  cgpa: s.cgpa != null ? parseFloat(s.cgpa) : null,
});

const appFlatSelect = {
  id: applicationsTable.id,
  studentId: applicationsTable.studentId,
  opportunityId: applicationsTable.opportunityId,
  status: applicationsTable.status,
  appliedAt: applicationsTable.appliedAt,
  notes: applicationsTable.notes,
  updatedAt: applicationsTable.updatedAt,
  student: studentsTable,
  opportunity: opportunitiesTable,
  company: companiesTable,
};

const reshapeApp = (row: typeof appFlatSelect & {
  id: number; studentId: number; opportunityId: number; status: string;
  appliedAt: Date; notes: string | null; updatedAt: Date;
  student: typeof studentsTable.$inferSelect;
  opportunity: typeof opportunitiesTable.$inferSelect;
  company: typeof companiesTable.$inferSelect;
}) => ({
  id: row.id,
  studentId: row.studentId,
  opportunityId: row.opportunityId,
  status: row.status,
  appliedAt: row.appliedAt,
  notes: row.notes,
  updatedAt: row.updatedAt,
  student: row.student,
  opportunity: { ...row.opportunity, company: row.company },
});

router.get("/students", async (req, res): Promise<void> => {
  const query = ListStudentsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions: SQL[] = [];

  if (query.data.search) {
    const search = `%${query.data.search}%`;
    conditions.push(
      or(
        ilike(studentsTable.name, search),
        ilike(studentsTable.email, search),
        ilike(studentsTable.department, search),
      ) as SQL
    );
  }
  if (query.data.placementStatus) {
    conditions.push(eq(studentsTable.placementStatus, query.data.placementStatus as "placed" | "unplaced" | "in_progress"));
  }
  if (query.data.department) {
    conditions.push(ilike(studentsTable.department, `%${query.data.department}%`));
  }

  const students = await db
    .select()
    .from(studentsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(studentsTable.createdAt);

  res.json(students.map(normalizeStudent));
});

router.post("/students", async (req, res): Promise<void> => {
  const parsed = CreateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const [student] = await db.insert(studentsTable).values({
    name: data.name,
    email: data.email,
    phone: data.phone ?? null,
    degree: data.degree,
    department: data.department,
    graduationYear: data.graduationYear,
    cgpa: data.cgpa != null ? String(data.cgpa) : null,
    resumeLink: data.resumeLink ?? null,
    placementStatus: (data.placementStatus ?? "unplaced") as "placed" | "unplaced" | "in_progress",
  }).returning();

  res.status(201).json(normalizeStudent(student));
});

router.get("/students/:id", async (req, res): Promise<void> => {
  const params = GetStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, params.data.id));
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json(normalizeStudent(student));
});

router.put("/students/:id", async (req, res): Promise<void> => {
  const params = UpdateStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const updateData: Partial<typeof studentsTable.$inferInsert> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.email !== undefined) updateData.email = data.email;
  if (data.phone !== undefined) updateData.phone = data.phone ?? null;
  if (data.degree !== undefined) updateData.degree = data.degree;
  if (data.department !== undefined) updateData.department = data.department;
  if (data.graduationYear !== undefined) updateData.graduationYear = data.graduationYear;
  if (data.cgpa !== undefined) updateData.cgpa = data.cgpa != null ? String(data.cgpa) : null;
  if (data.resumeLink !== undefined) updateData.resumeLink = data.resumeLink ?? null;
  if (data.placementStatus !== undefined) updateData.placementStatus = data.placementStatus as "placed" | "unplaced" | "in_progress";

  const [student] = await db.update(studentsTable).set(updateData).where(eq(studentsTable.id, params.data.id)).returning();
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json(normalizeStudent(student));
});

router.delete("/students/:id", async (req, res): Promise<void> => {
  const params = DeleteStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [student] = await db.delete(studentsTable).where(eq(studentsTable.id, params.data.id)).returning();
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/students/:id/applications", async (req, res): Promise<void> => {
  const params = GetStudentApplicationsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const rows = await db
    .select(appFlatSelect)
    .from(applicationsTable)
    .innerJoin(studentsTable, eq(applicationsTable.studentId, studentsTable.id))
    .innerJoin(opportunitiesTable, eq(applicationsTable.opportunityId, opportunitiesTable.id))
    .innerJoin(companiesTable, eq(opportunitiesTable.companyId, companiesTable.id))
    .where(eq(applicationsTable.studentId, params.data.id))
    .orderBy(applicationsTable.appliedAt);

  res.json(rows.map((r) => ({
    id: r.id,
    studentId: r.studentId,
    opportunityId: r.opportunityId,
    status: r.status,
    appliedAt: r.appliedAt,
    notes: r.notes,
    updatedAt: r.updatedAt,
    student: r.student,
    opportunity: { ...r.opportunity, company: r.company },
  })));
});

export default router;
