import { Router, type IRouter } from "express";
import healthRouter from "./health";
import studentsRouter from "./students";
import companiesRouter from "./companies";
import opportunitiesRouter from "./opportunities";
import applicationsRouter from "./applications";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(studentsRouter);
router.use(companiesRouter);
router.use(opportunitiesRouter);
router.use(applicationsRouter);
router.use(dashboardRouter);

export default router;
