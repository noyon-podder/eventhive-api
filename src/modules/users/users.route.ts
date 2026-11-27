import { Router } from "express";
import { UsersController } from "./users.controller";

const router = Router();

router.post("/", UsersController.createUser);

export const UserRoutes = router;
