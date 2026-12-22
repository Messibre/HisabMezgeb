import { Prisma } from '@prisma/client';
import { prisma } from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { HTTP_STATUS, ERROR_CODES } from '../constants/index.js';

export type CustomerWithBalance = {
  id: string;
  name: string;
  note: string | null;
  balance: number;
  createdAt: Date;
  updatedAt: Date;
};

export type CustomerHistoryItem = {
  id: string;
  kind: 'borrow' | 'payment';
  date: Date;
  amount: number;
  itemsDescription: string | null;
  note: string | null;
};

export type CustomerDetail = {
  id: string;
  name: string;
  note: string | null;
  balance: number;
  history: CustomerHistoryItem[];
  createdAt: Date;
  updatedAt: Date;
};

type BalanceClient = Pick<Prisma.TransactionClient, 'debtBorrowRecord' | 'debtPayment'>;

/**
 * Balance is always computed, never stored. Sums are subtracted as decimals so a
 * full payment of e.g. 0.30 is never refused because of floating point drift.
 */
export const calculateCustomerBalance = async (
  customerId: string,
  client: BalanceClient = prisma,
): Promise<number> => {
  const borrows = await client.debtBorrowRecord.aggregate({
    where: {
      customerId,
      deletedAt: null,
    },
    _sum: { amount: true },
  });

  const payments = await client.debtPayment.aggregate({
    where: {
      customerId,
      deletedAt: null,
    },
    _sum: { amount: true },
  });

  const totalBorrowed = borrows._sum.amount ?? new Prisma.Decimal(0);
  const totalPaid = payments._sum.amount ?? new Prisma.Decimal(0);
  const balance = new Prisma.Decimal(totalBorrowed).minus(totalPaid);

  // Clamp at 0 – should never be negative, but defensive
  return balance.isNegative() ? 0 : balance.toNumber();
};

export const listCustomersWithBalance = async (
  accountId: string,
  search?: string,
): Promise<CustomerWithBalance[]> => {
  const where: Prisma.DebtCustomerWhereInput = {
    accountId,
    deletedAt: null,
  };

  if (search) {
    where.name = { contains: search, mode: 'insensitive' };
  }

  const customers = await prisma.debtCustomer.findMany({
    where,
    orderBy: { name: 'asc' },
  });

  if (customers.length === 0) return [];

  // Two grouped sums for all customers instead of two queries per customer.
  const customerIds = customers.map((c) => c.id);
  const [borrowSums, paymentSums] = await Promise.all([
    prisma.debtBorrowRecord.groupBy({
      by: ['customerId'],
      where: { customerId: { in: customerIds }, deletedAt: null },
      _sum: { amount: true },
    }),
    prisma.debtPayment.groupBy({
      by: ['customerId'],
      where: { customerId: { in: customerIds }, deletedAt: null },
      _sum: { amount: true },
    }),
  ]);

  const borrowed = new Map(borrowSums.map((r) => [r.customerId, r._sum.amount ?? new Prisma.Decimal(0)]));
  const paid = new Map(paymentSums.map((r) => [r.customerId, r._sum.amount ?? new Prisma.Decimal(0)]));

  return customers.map((customer) => {
    const balance = new Prisma.Decimal(borrowed.get(customer.id) ?? 0).minus(paid.get(customer.id) ?? 0);
    return {
      id: customer.id,
      name: customer.name,
      note: customer.note,
      balance: balance.isNegative() ? 0 : balance.toNumber(),
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt,
    };
  });
};

export const createCustomer = async (
  accountId: string,
  data: {
    name: string;
    note?: string;
    id?: string;
  },
): Promise<CustomerWithBalance> => {
  // Sent again after a lost reply.
  const saved = data.id && (await prisma.debtCustomer.findFirst({ where: { id: data.id, accountId, deletedAt: null } }));
  if (saved) {
    return {
      id: saved.id,
      name: saved.name,
      note: saved.note,
      balance: await calculateCustomerBalance(saved.id),
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    };
  }

  const createData: {
    id?: string;
    accountId: string;
    name: string;
    note?: string | null;
  } = {
    accountId,
    name: data.name,
  };

  if (data.note !== undefined) {
    createData.note = data.note;
  }
  if (data.id) createData.id = data.id;

  const customer = await prisma.debtCustomer.create({
    data: createData,
  });

  return {
    id: customer.id,
    name: customer.name,
    note: customer.note,
    balance: 0,
    createdAt: customer.createdAt,
    updatedAt: customer.updatedAt,
  };
};

export const getCustomerWithHistory = async (
  accountId: string,
  customerId: string,
): Promise<CustomerDetail> => {
  const customer = await prisma.debtCustomer.findUnique({
    where: {
      id: customerId,
      accountId,
      deletedAt: null,
    },
  });

  if (!customer) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Debt customer not found', [], ERROR_CODES.CUSTOMER_NOT_FOUND);
  }

  const borrows = await prisma.debtBorrowRecord.findMany({
    where: {
      customerId,
      deletedAt: null,
    },
    orderBy: { date: 'asc' },
  });

  const payments = await prisma.debtPayment.findMany({
    where: {
      customerId,
      deletedAt: null,
    },
    orderBy: { date: 'asc' },
  });

  // Interleave history by date
  const history: CustomerHistoryItem[] = [];

  let i = 0,
    j = 0;
  while (i < borrows.length || j < payments.length) {
    const borrow = borrows[i];
    const payment = payments[j];
    if (!borrow || (payment && payment.date < borrow.date)) {
      history.push({
        id: payment.id,
        kind: 'payment',
        date: payment.date,
        amount: payment.amount.toNumber(),
        itemsDescription: null,
        note: payment.note,
      });
      j++;
    } else {
      history.push({
        id: borrow.id,
        kind: 'borrow',
        date: borrow.date,
        amount: borrow.amount.toNumber(),
        itemsDescription: borrow.itemsDescription,
        note: borrow.note,
      });
      i++;
    }
  }

  const balance = await calculateCustomerBalance(customerId);

  return {
    id: customer.id,
    name: customer.name,
    note: customer.note,
    balance,
    history,
    createdAt: customer.createdAt,
    updatedAt: customer.updatedAt,
  };
};

export const updateCustomer = async (
  accountId: string,
  customerId: string,
  data: {
    name?: string;
    note?: string;
  },
): Promise<CustomerWithBalance> => {
  const existing = await prisma.debtCustomer.findUnique({
    where: {
      id: customerId,
      accountId,
      deletedAt: null,
    },
  });

  if (!existing) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Debt customer not found', [], ERROR_CODES.CUSTOMER_NOT_FOUND);
  }

  const updateData: { name?: string; note?: string | null } = {};
  if (data.name !== undefined) {
    updateData.name = data.name;
  }
  if (data.note !== undefined) {
    updateData.note = data.note;
  }

  if (Object.keys(updateData).length === 0) {
    // No changes, but still need to return with balance
    const balance = await calculateCustomerBalance(customerId);
    return {
      id: existing.id,
      name: existing.name,
      note: existing.note,
      balance,
      createdAt: existing.createdAt,
      updatedAt: existing.updatedAt,
    };
  }

  const updated = await prisma.debtCustomer.update({
    where: { id: customerId },
    data: updateData,
  });

  const balance = await calculateCustomerBalance(customerId);

  return {
    id: updated.id,
    name: updated.name,
    note: updated.note,
    balance,
    createdAt: updated.createdAt,
    updatedAt: updated.updatedAt,
  };
};

export const softDeleteCustomer = async (accountId: string, customerId: string): Promise<void> => {
  const existing = await prisma.debtCustomer.findUnique({
    where: {
      id: customerId,
      accountId,
      deletedAt: null,
    },
  });

  if (!existing) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Debt customer not found', [], ERROR_CODES.CUSTOMER_NOT_FOUND);
  }

  await prisma.debtCustomer.update({
    where: { id: customerId },
    data: { deletedAt: new Date() },
  });
};
