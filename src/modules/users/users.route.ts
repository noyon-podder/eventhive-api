import { Router } from "express";
import { UsersController } from "./users.controller";
import validateRequest from "../../middleware/validateRequest";
import { createUserValidationSchema } from "./user.validate";
import { resolveDocumentURI } from "typescript/unstable/proto";

const router = Router();

router.post(
  "/",
  validateRequest(createUserValidationSchema),
  UsersController.createUser,
);

router.get("/", UsersController.getAllUser);

export const UserRoutes = router;
