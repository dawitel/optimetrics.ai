import { Router } from "express";
import { validateProject } from "../middlewares/validators";
import { ProjectController } from "../controllers/ProjectController";

const router: Router = Router();
const projectController = new ProjectController();

router.post("/", validateProject, projectController.create);
router.get("/", projectController.list);
router.get("/:id", projectController.get);
router.put("/:id", validateProject, projectController.update);
router.delete("/:id", projectController.delete);

export const projectRoutes: Router = router;
