import { Router } from "express";
import { validateDomain } from "../middlewares/validators";
import { DomainController } from "../controllers/DomainController";

const router: Router = Router();
const domainController = new DomainController();

router.post("/", validateDomain, domainController.create);
router.get("/", domainController.list);
router.get("/:id", domainController.get);
router.put("/:id", validateDomain, domainController.update);
router.delete("/:id", domainController.delete);
router.post("/:id/analyze", domainController.analyze);

export const domainRoutes: Router = router;
