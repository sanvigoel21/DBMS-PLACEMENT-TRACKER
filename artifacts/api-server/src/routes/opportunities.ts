import { Router, type IRouter } from "express";
import { eq, ilike, or, and, SQL } from "drizzle-orm";
import { db, opportunitiesTable, companiesTable } from "@workspace/db";
import {
  ListOpportunitiesQueryParams,
  CreateOpportunityBody,
  GetOpportunityParams,
  UpdateOpportunityBody,
  UpdateOpportunityParams,
  DeleteOpportunityParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const dateToStr = (d: Date | string | null | undefined): string | null =>
  d == null ? null : d instanceof Date ? d.toISOString().split("T")[0] : d;

const flatSelect = {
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
};

router.get("/opportunities", async (req, res): Promise<void> => {
  const query = ListOpportunitiesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions: SQL[] = [];

  if (query.data.search) {
    const search = `%${query.data.search}%`;
    conditions.push(
      or(ilike(opportunitiesTable.roleTitle, search), ilike(companiesTable.name, search)) as SQL
    );
  }
  if (query.data.type) {
    conditions.push(eq(opportunitiesTable.type, query.data.type as "internship" | "full_time"));
  }
  if (query.data.companyId) {
    conditions.push(eq(opportunitiesTable.companyId, query.data.companyId));
  }

  const rows = await db
    .select(flatSelect)
    .from(opportunitiesTable)
    .innerJoin(companiesTable, eq(opportunitiesTable.companyId, companiesTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(opportunitiesTable.createdAt);

  res.json(rows);
});

router.post("/opportunities", async (req, res): Promise<void> => {
  const parsed = CreateOpportunityBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const [opp] = await db.insert(opportunitiesTable).values({
    companyId: data.companyId,
    roleTitle: data.roleTitle,
    type: data.type as "internship" | "full_time",
    package: data.package ?? null,
    location: data.location ?? null,
    applicationDeadline: dateToStr(data.applicationDeadline as Date | undefined),
    eligibilityCriteria: data.eligibilityCriteria ?? null,
    description: data.description ?? null,
  }).returning();

  const [withCompany] = await db
    .select(flatSelect)
    .from(opportunitiesTable)
    .innerJoin(companiesTable, eq(opportunitiesTable.companyId, companiesTable.id))
    .where(eq(opportunitiesTable.id, opp.id));

  res.status(201).json(withCompany);
});

router.get("/opportunities/:id", async (req, res): Promise<void> => {
  const params = GetOpportunityParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [opp] = await db
    .select(flatSelect)
    .from(opportunitiesTable)
    .innerJoin(companiesTable, eq(opportunitiesTable.companyId, companiesTable.id))
    .where(eq(opportunitiesTable.id, params.data.id));

  if (!opp) {
    res.status(404).json({ error: "Opportunity not found" });
    return;
  }

  res.json(opp);
});

router.put("/opportunities/:id", async (req, res): Promise<void> => {
  const params = UpdateOpportunityParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateOpportunityBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const updateData: Partial<typeof opportunitiesTable.$inferInsert> = {};
  if (data.companyId !== undefined) updateData.companyId = data.companyId;
  if (data.roleTitle !== undefined) updateData.roleTitle = data.roleTitle;
  if (data.type !== undefined) updateData.type = data.type as "internship" | "full_time";
  if (data.package !== undefined) updateData.package = data.package ?? null;
  if (data.location !== undefined) updateData.location = data.location ?? null;
  if (data.applicationDeadline !== undefined)
    updateData.applicationDeadline = dateToStr(data.applicationDeadline as Date | undefined);
  if (data.eligibilityCriteria !== undefined) updateData.eligibilityCriteria = data.eligibilityCriteria ?? null;
  if (data.description !== undefined) updateData.description = data.description ?? null;

  const [opp] = await db
    .update(opportunitiesTable)
    .set(updateData)
    .where(eq(opportunitiesTable.id, params.data.id))
    .returning();

  if (!opp) {
    res.status(404).json({ error: "Opportunity not found" });
    return;
  }

  const [withCompany] = await db
    .select(flatSelect)
    .from(opportunitiesTable)
    .innerJoin(companiesTable, eq(opportunitiesTable.companyId, companiesTable.id))
    .where(eq(opportunitiesTable.id, opp.id));

  res.json(withCompany);
});

router.delete("/opportunities/:id", async (req, res): Promise<void> => {
  const params = DeleteOpportunityParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [opp] = await db.delete(opportunitiesTable).where(eq(opportunitiesTable.id, params.data.id)).returning();
  if (!opp) {
    res.status(404).json({ error: "Opportunity not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
