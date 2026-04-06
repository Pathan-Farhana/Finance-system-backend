import { Router } from "express";
import { FinanceService } from "../services/financeService.ts";
import { FinancialRecordCreateSchema, FinancialRecordUpdateSchema } from "../schemas/recordSchemas.ts";
import { authenticate, authorize } from "../middleware/authMiddleware.ts";
import { UserRole } from "../models/User.ts";
import { RecordType } from "../models/FinancialRecord.ts";

const router = Router();

router.get("/", authenticate, async (req, res) => {
  try {
    const { type, category, startDate, endDate, userId } = req.query;
    const filters = {
      type: type as RecordType,
      category: category as string,
      startDate: startDate as string,
      endDate: endDate as string,
      userId: userId ? Number(userId) : undefined,
    };
    const records = await FinanceService.getAllRecords(filters);
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch records" });
  }
});

router.post("/", authenticate, authorize([UserRole.ADMIN, UserRole.ANALYST]), async (req, res) => {
  try {
    const validatedData = FinancialRecordCreateSchema.parse(req.body);
    const record = await FinanceService.createRecord(validatedData);
    res.status(201).json(record);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: "Failed to create record" });
  }
});

router.put("/:id", authenticate, authorize([UserRole.ADMIN]), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const validatedData = FinancialRecordUpdateSchema.parse(req.body);
    const record = await FinanceService.updateRecord(id, validatedData);
    if (!record) return res.status(404).json({ error: "Record not found" });
    res.json(record);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: "Failed to update record" });
  }
});

router.delete("/:id", authenticate, authorize([UserRole.ADMIN]), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const success = await FinanceService.deleteRecord(id);
    if (!success) return res.status(404).json({ error: "Record not found" });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Failed to delete record" });
  }
});

export default router;
