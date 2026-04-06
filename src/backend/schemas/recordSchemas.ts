import { z } from "zod";
import { RecordType } from "../models/FinancialRecord.ts";

export const FinancialRecordCreateSchema = z.object({
  amount: z.number().positive("Amount must be positive"),
  type: z.nativeEnum(RecordType),
  category: z.string().min(1, "Category is required"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format").optional(),
  notes: z.string().optional(),
  userId: z.number().int().positive(),
});

export const FinancialRecordUpdateSchema = FinancialRecordCreateSchema.partial().omit({ userId: true });

export const FinancialRecordResponseSchema = z.object({
  id: z.number(),
  amount: z.number(),
  type: z.nativeEnum(RecordType),
  category: z.string(),
  date: z.string(),
  notes: z.string().nullable(),
  userId: z.number(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type FinancialRecordCreate = z.infer<typeof FinancialRecordCreateSchema>;
export type FinancialRecordUpdate = z.infer<typeof FinancialRecordUpdateSchema>;
export type FinancialRecordResponse = z.infer<typeof FinancialRecordResponseSchema>;
