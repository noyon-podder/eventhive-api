import express, { Request, Response, Application } from "express";
import cors from "cors";
import logger from "./middleware/logger";
import globalErrorHandler from "./middleware/globalErrorHandler";
import { UserRoutes } from "./modules/users/users.route";
import { AuthRoutes } from "./modules/auth/auth.route";
import { EventRoutes } from "./modules/events/events.route";
import { BookingRoutes } from "./modules/bookings/bookings.route";
import notFoundErrorHandler from "./middleware/notfountRoute";

const app: Application = express();

// middleware

// IN BUILT MIDDLEWARE
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

// CUSTOM MIDDLEWARE
app.use(
  cors({
    origin: ["http://localhost:3000"],
    optionsSuccessStatus: 200,
  }),
);
app.use(logger);

// API ROUTES
app.use("/api/v1/users", UserRoutes);
app.use("/api/v1/auth", AuthRoutes);
app.use("/api/v1/events", EventRoutes);
app.use("/api/v1/bookings", BookingRoutes);

app.get("/", (req: Request, res: Response) => {
  res.send("Hello World!");
});

// NOT FOUND ROUTE HANDLER
app.use(notFoundErrorHandler);

// GLOBAL ERROR HANDLER
app.use(globalErrorHandler);

export default app;
