import { Op } from "sequelize";
import { FinancialRecord, RecordType } from "../models/FinancialRecord.ts";
import { FinancialRecordCreate, FinancialRecordUpdate } from "../schemas/recordSchemas.ts";

export class FinanceService {
  static async createRecord(data: FinancialRecordCreate) {
    return await FinancialRecord.create(data as any);
  }

  static async getAllRecords(filters: {
    type?: RecordType;
    category?: string;
    startDate?: string;
    endDate?: string;
    userId?: number;
  }) {
    const where: any = {};
    if (filters.type) where.type = filters.type;
    if (filters.category) where.category = filters.category;
    if (filters.userId) where.userId = filters.userId;
    
    if (filters.startDate || filters.endDate) {
      where.date = {};
      if (filters.startDate) where.date[Op.gte] = filters.startDate;
      if (filters.endDate) where.date[Op.lte] = filters.endDate;
    }

    return await FinancialRecord.findAll({ where, order: [["date", "DESC"]] });
  }

  static async getRecordById(id: number) {
    return await FinancialRecord.findByPk(id);
  }

  static async updateRecord(id: number, data: FinancialRecordUpdate) {
    const record = await FinancialRecord.findByPk(id);
    if (!record) return null;
    return await record.update(data as any);
  }

  static async deleteRecord(id: number) {
    const record = await FinancialRecord.findByPk(id);
    if (!record) return false;
    await record.destroy();
    return true;
  }

  static async getAnalytics(userId?: number) {
    const where: any = userId ? { userId } : {};
    const records = await FinancialRecord.findAll({ where });

    let totalIncome = 0;
    let totalExpenses = 0;
    const categoryBreakdown: Record<string, number> = {};
    const monthlySummary: Record<string, { income: number; expense: number }> = {};

    records.forEach((record) => {
      const amount = Number(record.amount);
      if (record.type === RecordType.INCOME) {
        totalIncome += amount;
      } else {
        totalExpenses += amount;
      }

      // Category breakdown
      categoryBreakdown[record.category] = (categoryBreakdown[record.category] || 0) + amount;

      // Monthly summary
      const month = record.date.toString().substring(0, 7); // YYYY-MM
      if (!monthlySummary[month]) {
        monthlySummary[month] = { income: 0, expense: 0 };
      }
      if (record.type === RecordType.INCOME) {
        monthlySummary[month].income += amount;
      } else {
        monthlySummary[month].expense += amount;
      }
    });

    return {
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      categoryBreakdown,
      monthlySummary,
      recentTransactions: records.slice(0, 5),
    };
  }
}
