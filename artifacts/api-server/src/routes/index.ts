import { Router, type IRouter } from "express";
import healthRouter from "./health";
import charadesDeckRouter from "./charades/generate-deck";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/charades", charadesDeckRouter);

export default router;
