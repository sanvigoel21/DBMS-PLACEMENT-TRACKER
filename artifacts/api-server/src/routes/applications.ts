import { Router, type IRouter } from "express";
import { eq, and, SQL } from "drizzle-orm";
import { db, applicationsTable, studentsTable, opportunitiesTable, companiesTable } from "@workspace/db";
import {
  ListApplicationsQueryParams,
  CreateApplicationBody,
  GetApplicationParams,
  UpdateApplicationBody,
  UpdateApplicationParams,
  DeleteApplicationParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const flatSelect = {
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

type FlatRow = {
  id: number;
  studentId: number;
  opportunityId: number;
  status: string;
  appliedAt: Date;
  notes: string | null;
  updatedAt: Date;
  student: typeof studentsTable.$inferSelect;
  opportunity: typeof opportunitiesTable.$inferSelect;
  company: typeof companiesTable.$inferSelect;
};

const reshape = (row: FlatRow) => ({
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

const baseQuery = () =>
  db
    .select(flatSelect)
    .from(applicationsTable)
    .innerJoin(studentsTable, eq(applicationsTable.studentId, studentsTable.id))
    .innerJoin(opportunitiesTable, eq(applicationsTable.opportunityId, opportunitiesTable.id))
    .innerJoin(companiesTable, eq(opportunitiesTable.companyId, companiesTable.id));

router.get("/applications", async (req, res): Promise<void> => {
  const query = ListApplicationsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions: SQL[] = [];
  if (query.data.status) {
    conditions.push(eq(applicationsTable.status, query.data.status as "applied" | "shortlisted" | "interviewed" | "selected" | "rejected"));
  }
  if (query.data.studentId) {
    conditions.push(eq(applicationsTable.studentId, query.data.studentId));
  }
  if (query.data.opportunityId) {
    conditions.push(eq(applicationsTable.opportunityId, query.data.opportunityId));
  }

  const rows = await baseQuery()
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(applicationsTable.appliedAt);

  res.json(rows.map(reshape));
});

router.post("/applications", async (req, res): Promise<void> => {
  const parsed = CreateApplicationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const [app] = await db.insert(applicationsTable).values({
    studentId: data.studentId,
    opportunityId: data.opportunityId,
    status: (data.status ?? "applied") as "applied" | "shortlisted" | "interviewed" | "selected" | "rejected",
    notes: data.notes ?? null,
  }).returning();

  const [row] = await baseQuery().where(eq(applicationsTable.id, app.id));
  res.status(201).json(reshape(row));
});

router.get("/applications/:id", async (req, res): Promise<void> => {
  const params = GetApplicationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await baseQuery().where(eq(applicationsTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  res.json(reshape(row));
});

router.put("/applications/:id", async (req, res): Promise<void> => {
  const params = UpdateApplicationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateApplicationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const updateData: Partial<typeof applicationsTable.$inferInsert> = {};
  if (data.status !== undefined) updateData.status = data.status as "applied" | "shortlisted" | "interviewed" | "selected" | "rejected";
  if (data.notes !== undefined) updateData.notes = data.notes ?? null;

  const [app] = await db
    .update(applicationsTable)
    .set(updateData)
    .where(eq(applicationsTable.id, params.data.id))
    .returning();

  if (!app) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  const [row] = await baseQuery().where(eq(applicationsTable.id, app.id));
  res.json(reshape(row));
});

router.delete("/applications/:id", async (req, res): Promise<void> => {
  const params = DeleteApplicationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [app] = await db.delete(applicationsTable).where(eq(applicationsTable.id, params.data.id)).returning();
  if (!app) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
