import { Router } from "express";
import { createBooking, updateBooking, getBookings } from "../controllers/bookingcontroller.js";
import { authenticate, requireRole } from "../middleware/auth.js";

export const bookingRouter = Router();
//do rezerwacji potrzebne jest zalogowanie wiec kazda trasa sprawdza zalogowanie i role
bookingRouter.use(authenticate);
bookingRouter.post("/", requireRole("uczeń"), createBooking);
bookingRouter.get("/", getBookings);
bookingRouter.patch("/:id", updateBooking);