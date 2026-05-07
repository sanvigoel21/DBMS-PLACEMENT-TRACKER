import { Router, type IRouter } from "express";
import healthRouter from "./health";
import studentsRouter from "./students";
import companiesRouter from "./companies";
import opportunitiesRouter from "./opportunities";
import applicationsRouter from "./applications";
import dashboardRouter from "./dashboard";
import authRouter from "./auth";

const router: IRouter = Router();

router.use(authRouter);
router.use(healthRouter);
router.use(studentsRouter);
router.use(companiesRouter);
router.use(opportunitiesRouter);
router.use(applicationsRouter);
router.use(dashboardRouter);

export default router;
