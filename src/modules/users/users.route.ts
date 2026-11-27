import { Router } from "express";
import { UsersController } from "./users.controller";
import validateRequest from "../../middleware/validateRequest";
import { createUserValidationSchema } from "./user.validate";

const router = Router();

router.post(
  "/",
  validateRequest(createUserValidationSchema),
  UsersController.createUser,
);

export const UserRoutes = router;
