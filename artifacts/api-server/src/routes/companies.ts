import { Router, type IRouter } from "express";
import { eq, ilike, or, and, SQL } from "drizzle-orm";
import { db, companiesTable, opportunitiesTable } from "@workspace/db";
import {
  ListCompaniesQueryParams,
  CreateCompanyBody,
  GetCompanyParams,
  UpdateCompanyBody,
  UpdateCompanyParams,
  DeleteCompanyParams,
  GetCompanyOpportunitiesParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const oppWithCompanySelect = {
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

router.get("/companies", async (req, res): Promise<void> => {
  const query = ListCompaniesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions: SQL[] = [];
  if (query.data.search) {
    const search = `%${query.data.search}%`;
    conditions.push(
      or(ilike(companiesTable.name, search), ilike(companiesTable.industry, search)) as SQL
    );
  }

  const companies = await db
    .select()
    .from(companiesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(companiesTable.name);

  res.json(companies);
});

router.post("/companies", async (req, res): Promise<void> => {
  const parsed = CreateCompanyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const [company] = await db.insert(companiesTable).values({
    name: data.name,
    industry: data.industry,
    website: data.website ?? null,
    location: data.location ?? null,
    hrContactName: data.hrContactName ?? null,
    hrContactEmail: data.hrContactEmail ?? null,
  }).returning();

  res.status(201).json(company);
});

router.get("/companies/:id", async (req, res): Promise<void> => {
  const params = GetCompanyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, params.data.id));
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }

  res.json(company);
});

router.put("/companies/:id", async (req, res): Promise<void> => {
  const params = UpdateCompanyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateCompanyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const updateData: Partial<typeof companiesTable.$inferInsert> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.industry !== undefined) updateData.industry = data.industry;
  if (data.website !== undefined) updateData.website = data.website ?? null;
  if (data.location !== undefined) updateData.location = data.location ?? null;
  if (data.hrContactName !== undefined) updateData.hrContactName = data.hrContactName ?? null;
  if (data.hrContactEmail !== undefined) updateData.hrContactEmail = data.hrContactEmail ?? null;

  const [company] = await db.update(companiesTable).set(updateData).where(eq(companiesTable.id, params.data.id)).returning();
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }

  res.json(company);
});

router.delete("/companies/:id", async (req, res): Promise<void> => {
  const params = DeleteCompanyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [company] = await db.delete(companiesTable).where(eq(companiesTable.id, params.data.id)).returning();
  if (!company) {
    res.status(404).json({ error: "Company not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/companies/:id/opportunities", async (req, res): Promise<void> => {
  const params = GetCompanyOpportunitiesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const rows = await db
    .select(oppWithCompanySelect)
    .from(opportunitiesTable)
    .innerJoin(companiesTable, eq(opportunitiesTable.companyId, companiesTable.id))
    .where(eq(opportunitiesTable.companyId, params.data.id))
    .orderBy(opportunitiesTable.createdAt);

  res.json(rows);
});

export default router;
