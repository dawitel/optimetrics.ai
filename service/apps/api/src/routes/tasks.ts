import { Router } from "express";
import { TaskController } from "../controllers/TaskController";

const router: Router = Router();
const taskController = new TaskController();

router.get("/", taskController.list);
router.get("/:id", taskController.get);
router.post("/:id/retry", taskController.retry);

export const taskRoutes: Router = router;
