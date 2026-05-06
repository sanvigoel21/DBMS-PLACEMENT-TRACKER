import { Router, type IRouter } from "express";
import { eq, count, sql } from "drizzle-orm";
import { db, studentsTable, opportunitiesTable, applicationsTable, companiesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const [totalStudents] = await db.select({ count: count() }).from(studentsTable);
  const [placedStudents] = await db.select({ count: count() }).from(studentsTable).where(eq(studentsTable.placementStatus, "placed"));
  const [activeOpportunities] = await db.select({ count: count() }).from(opportunitiesTable);
  const [totalApplications] = await db.select({ count: count() }).from(applicationsTable);
  const [internshipApps] = await db.select({ count: count() }).from(applicationsTable)
    .innerJoin(opportunitiesTable, eq(applicationsTable.opportunityId, opportunitiesTable.id))
    .where(eq(opportunitiesTable.type, "internship"));
  const [fullTimeApps] = await db.select({ count: count() }).from(applicationsTable)
    .innerJoin(opportunitiesTable, eq(applicationsTable.opportunityId, opportunitiesTable.id))
    .where(eq(opportunitiesTable.type, "full_time"));

  const total = Number(totalStudents.count);
  const placed = Number(placedStudents.count);

  res.json({
    totalStudents: total,
    placedStudents: placed,
    activeOpportunities: Number(activeOpportunities.count),
    totalApplications: Number(totalApplications.count),
    internshipApplications: Number(internshipApps.count),
    fullTimeApplications: Number(fullTimeApps.count),
    placementRate: total > 0 ? Math.round((placed / total) * 100) : 0,
  });
});

router.get("/dashboard/application-pipeline", async (_req, res): Promise<void> => {
  const pipeline = await db
    .select({
      status: applicationsTable.status,
      count: count(),
    })
    .from(applicationsTable)
    .groupBy(applicationsTable.status);

  res.json(pipeline.map(p => ({ status: p.status, count: Number(p.count) })));
});

router.get("/dashboard/recent-applications", async (_req, res): Promise<void> => {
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
    .orderBy(sql`${applicationsTable.appliedAt} desc`)
    .limit(10);

  res.json(apps);
});

export default router;
