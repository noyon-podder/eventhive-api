import { Router } from "express";
import { EventControllers } from "./event.controller";

const router = Router();

router.post("/", EventControllers.createEvent);

export const EventROutes = router;
