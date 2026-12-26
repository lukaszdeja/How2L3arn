import { Router } from "express";
import { getMyStudents, createAssignment, getAssignments, updateAssignment, deleteAssignment,
    submitAssignment, gradeAssignment, downloadFile,
} from "../controllers/assignmentcontroller.js";
import { authenticate, requireRole } from "../middleware/auth.js";
import { uploadFile } from "../middleware/upload.js";

export const assignmentRouter = Router();

assignmentRouter.use(authenticate);

const tutorOnly = requireRole("korepetytor");

assignmentRouter.get("/students", tutorOnly, getMyStudents);
assignmentRouter.get("/", getAssignments);
assignmentRouter.post("/", tutorOnly, createAssignment);
assignmentRouter.put("/:id", tutorOnly, updateAssignment);
assignmentRouter.delete("/:id", tutorOnly, deleteAssignment);
assignmentRouter.put("/:id/submission", requireRole("uczeń"), uploadFile, submitAssignment);
assignmentRouter.patch("/:id/grade", tutorOnly, gradeAssignment);
assignmentRouter.get("/:id/file", downloadFile);