import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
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

const buildApplicationDetail = async (app: typeof applicationsTable.$inferSelect) => {
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, app.studentId));
  const [opp] = await db
    .select({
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
    })
    .from(opportunitiesTable)
    .innerJoin(companiesTable, eq(opportunitiesTable.companyId, companiesTable.id))
    .where(eq(opportunitiesTable.id, app.opportunityId));

  return { ...app, student, opportunity: opp };
};

router.get("/applications", async (req, res): Promise<void> => {
  const query = ListApplicationsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let dbQuery = db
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
    .$dynamic();

  if (query.data.status) {
    dbQuery = dbQuery.where(eq(applicationsTable.status, query.data.status as "applied" | "shortlisted" | "interviewed" | "selected" | "rejected")) as typeof dbQuery;
  }

  if (query.data.studentId) {
    dbQuery = dbQuery.where(eq(applicationsTable.studentId, query.data.studentId)) as typeof dbQuery;
  }

  if (query.data.opportunityId) {
    dbQuery = dbQuery.where(eq(applicationsTable.opportunityId, query.data.opportunityId)) as typeof dbQuery;
  }

  const apps = await dbQuery.orderBy(applicationsTable.appliedAt);
  res.json(apps);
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

  const detail = await buildApplicationDetail(app);
  res.status(201).json(detail);
});

router.get("/applications/:id", async (req, res): Promise<void> => {
  const params = GetApplicationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [app] = await db.select().from(applicationsTable).where(eq(applicationsTable.id, params.data.id));
  if (!app) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  const detail = await buildApplicationDetail(app);
  res.json(detail);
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

  const [app] = await db.update(applicationsTable).set(updateData).where(eq(applicationsTable.id, params.data.id)).returning();
  if (!app) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  const detail = await buildApplicationDetail(app);
  res.json(detail);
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
