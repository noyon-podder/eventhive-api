import { Router } from "express";
import { UsersController } from "./users.controller";
import validateRequest from "../../middleware/validateRequest";
import { createUserValidationSchema } from "./user.validate";
import { resolveDocumentURI } from "typescript/unstable/proto";
import auth from "../../middleware/auth";
import { ROLES } from "../auth/auth.type";

const router = Router();

router.post(
  "/",
  validateRequest(createUserValidationSchema),
  UsersController.createUser,
);

router.get("/", auth(ROLES.ORGANIZER), UsersController.getAllUser);

export const UserRoutes = router;
