import { Router, type IRouter } from "express";
import healthRouter from "./health";
import atendimentosRouter from "./atendimentos";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/atendimentos", atendimentosRouter);
router.use("/dashboard", dashboardRouter);

export default router;
