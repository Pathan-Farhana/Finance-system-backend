import { Router } from "express";
import { FinanceService } from "../services/financeService.ts";
import { authenticate, authorize } from "../middleware/authMiddleware.ts";
import { UserRole } from "../models/User.ts";

const router = Router();

router.get("/", authenticate, authorize([UserRole.ADMIN, UserRole.ANALYST, UserRole.VIEWER]), async (req, res) => {
  try {
    const { userId } = req.query;
    const analytics = await FinanceService.getAnalytics(userId ? Number(userId) : undefined);
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

export default router;
