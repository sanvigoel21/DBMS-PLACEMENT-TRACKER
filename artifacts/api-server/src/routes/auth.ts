import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, usersTable, studentsTable, companiesTable } from "@workspace/db";

const router: IRouter = Router();

router.post("/auth/login", async (req, res): Promise<void> => {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase().trim()));
  if (!user) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  let studentData = null;
  let companyData = null;

  if (user.studentId) {
    const [s] = await db.select().from(studentsTable).where(eq(studentsTable.id, user.studentId));
    studentData = s ?? null;
  }

  if (user.companyId) {
    const [c] = await db.select().from(companiesTable).where(eq(companiesTable.id, user.companyId));
    companyData = c ?? null;
  }

  res.json({
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    studentId: user.studentId ?? null,
    companyId: user.companyId ?? null,
    student: studentData,
    company: companyData,
  });
});

router.get("/auth/users", async (_req, res): Promise<void> => {
  const users = await db
    .select({
      id: usersTable.id,
      email: usersTable.email,
      role: usersTable.role,
      name: usersTable.name,
      studentId: usersTable.studentId,
      companyId: usersTable.companyId,
      createdAt: usersTable.createdAt,
    })
    .from(usersTable);
  res.json(users);
});

router.post("/auth/users", async (req, res): Promise<void> => {
  const { email, password, role, name, studentId, companyId } = req.body ?? {};

  if (typeof email !== "string" || !email) {
    res.status(400).json({ error: "Valid email is required" });
    return;
  }
  if (typeof password !== "string" || password.length < 6) {
    res.status(400).json({ error: "Password must be at least 6 characters" });
    return;
  }
  if (!["admin", "student", "company"].includes(role)) {
    res.status(400).json({ error: "Role must be admin, student, or company" });
    return;
  }
  if (typeof name !== "string" || !name) {
    res.status(400).json({ error: "Name is required" });
    return;
  }

  const existing = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, email.toLowerCase().trim()));
  if (existing.length > 0) {
    res.status(409).json({ error: "A user with this email already exists" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const [user] = await db
    .insert(usersTable)
    .values({
      email: email.toLowerCase().trim(),
      passwordHash,
      role: role as "admin" | "student" | "company",
      name,
      studentId: studentId ? Number(studentId) : null,
      companyId: companyId ? Number(companyId) : null,
    })
    .returning({
      id: usersTable.id,
      email: usersTable.email,
      role: usersTable.role,
      name: usersTable.name,
      studentId: usersTable.studentId,
      companyId: usersTable.companyId,
      createdAt: usersTable.createdAt,
    });

  res.status(201).json(user);
});

router.delete("/auth/users/:id", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid user id" });
    return;
  }

  const [deleted] = await db.delete(usersTable).where(eq(usersTable.id, id)).returning({ id: usersTable.id });
  if (!deleted) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
