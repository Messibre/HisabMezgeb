import { z } from 'zod';
import { newRecordIdSchema } from './recordId.schema.js';

const dateSchema = z.coerce
  .date()
  .refine((date) => !isNaN(date.getTime()), { message: 'Invalid date format. Use YYYY-MM-DD' });

export const createDebtCustomerSchema = z.object({
  body: z.object({
    id: newRecordIdSchema,
    name: z.string().min(1, 'Customer name is required').max(100),
    note: z.string().max(500).optional(),
  }),
});

export const updateDebtCustomerSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid customer ID format'),
  }),
  body: z.object({
    name: z.string().min(1).max(100).optional(),
    note: z.string().max(500).optional(),
  }),
});

export const listDebtCustomersSchema = z.object({
  query: z.object({
    search: z.string().optional(),
  }),
});

export const getDebtCustomerSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid customer ID format'),
  }),
});

export const customerStatementSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid customer ID format'),
  }),
  query: z.object({
    format: z.enum(['pdf', 'docx']).default('pdf'),
    lang: z.enum(['en', 'am', 'ti']).default('en'),
    calendar: z.enum(['ethiopian', 'gregorian']).optional(),
  }),
});

export type CreateDebtCustomerInput = z.infer<typeof createDebtCustomerSchema>['body'];
export type UpdateDebtCustomerInput = z.infer<typeof updateDebtCustomerSchema>['body'];
export type ListDebtCustomersQuery = z.infer<typeof listDebtCustomersSchema>['query'];
export type CustomerStatementQuery = z.infer<typeof customerStatementSchema>['query'];
