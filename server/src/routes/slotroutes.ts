//trasy dla terminów - zalogowany korepetytor
import { Router } from "express";
import { createSlot, getMySlots, deleteSlot } from "../controllers/slotcontroller.js";
import { authenticate, requireRole } from "../middleware/auth.js";

export const slotRouter = Router();
//ochrona tras - tylko korepetytor
slotRouter.use(authenticate, requireRole("korepetytor"));

slotRouter.post("/", createSlot);
slotRouter.get("/me", getMySlots);
slotRouter.delete("/:id", deleteSlot);