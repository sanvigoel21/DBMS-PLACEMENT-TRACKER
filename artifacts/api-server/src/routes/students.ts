import { Router, type IRouter } from "express";
import { eq, ilike, or } from "drizzle-orm";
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

router.get("/students", async (req, res): Promise<void> => {
  const query = ListStudentsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let dbQuery = db.select().from(studentsTable).$dynamic();

  if (query.data.search) {
    const search = `%${query.data.search}%`;
    dbQuery = dbQuery.where(
      or(
        ilike(studentsTable.name, search),
        ilike(studentsTable.email, search),
        ilike(studentsTable.department, search),
      )
    ) as typeof dbQuery;
  }

  if (query.data.placementStatus) {
    dbQuery = dbQuery.where(eq(studentsTable.placementStatus, query.data.placementStatus as "placed" | "unplaced" | "in_progress")) as typeof dbQuery;
  }

  if (query.data.department) {
    dbQuery = dbQuery.where(ilike(studentsTable.department, `%${query.data.department}%`)) as typeof dbQuery;
  }

  const students = await dbQuery.orderBy(studentsTable.createdAt);
  res.json(students);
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

  res.status(201).json(student);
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

  res.json(student);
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

  res.json(student);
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

  const apps = await db
    .select({
      id: applicationsTable.id,
      studentId: applicationsTable.studentId,
      opportunityId: applicationsTable.opportunityId,
      status: applicationsTable.status,
      appliedAt: applicationsTable.appliedAt,
      notes: applicationsTable.notes,
      updatedAt: applicationsTable.updatedAt,
      student: studentsTable,
      opportunity: {
        id: opportunitiesTable.id,
        companyId: opportunitiesTable.companyId,
        roleTitle: opportunitiesTable.roleTitle,
        type: opportunitiesTable.type,
        package: opportunitiesTable.package,
        location: opportunitiesTable.location,
        applicationDeadline: opportunitiesTable.applicationDeadline,
        eligibilityCriteria: opportunitiesTable.eligibilityCriteria,
        description: opportunitiesTable.description,
        createdAt: opportunitiesTable.createdAt,
        updatedAt: opportunitiesTable.updatedAt,
        company: companiesTable,
      },
    })
    .from(applicationsTable)
    .innerJoin(studentsTable, eq(applicationsTable.studentId, studentsTable.id))
    .innerJoin(opportunitiesTable, eq(applicationsTable.opportunityId, opportunitiesTable.id))
    .innerJoin(companiesTable, eq(opportunitiesTable.companyId, companiesTable.id))
    .where(eq(applicationsTable.studentId, params.data.id))
    .orderBy(applicationsTable.appliedAt);

  res.json(apps);
});

export default router;
