import { Router } from "express";
import { ReportController } from "../controllers/ReportController";

const router: Router = Router();
const reportController = new ReportController();

router.get("/seo/:domainId", reportController.getSeoReport);
router.get("/reviews/:domainId", reportController.getReviewReport);

export const reportRoutes: Router = router;
