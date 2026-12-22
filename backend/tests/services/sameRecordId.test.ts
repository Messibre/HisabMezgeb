import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { Prisma } from '@prisma/client';
import { prisma } from '../../src/config/db.js';
import { createBorrowRecord } from '../../src/services/debtBorrowRecord.service.js';
import { createCustomer } from '../../src/services/debtCustomer.service.js';
import { createPayment } from '../../src/services/debtPayment.service.js';
import { createFunding } from '../../src/services/funding.service.js';

/**
 * The reply to a save can get lost. The app then sends the same id again, and the
 * shop must not end up with the debt, payment or money written twice.
 */
vi.mock('../../src/config/db.js', () => {
  const table = () => ({
    create: vi.fn(),
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    aggregate: vi.fn(),
  });
  const prisma: Record<string, unknown> = {
    debtCustomer: table(),
    debtBorrowRecord: table(),
    debtPayment: table(),
    fundingEntry: table(),
    $queryRaw: vi.fn(),
  };
  prisma.$transaction = vi.fn((run: (tx: unknown) => unknown) => run(prisma));
  return { prisma };
});

const id = '3f0c1c9e-6a43-4a1b-9d55-0c2f0a6f7f10';
const day = new Date('2026-12-01');
const row = {
  id,
  accountId: 'acc-1',
  customerId: 'cust-1',
  name: 'Abebe',
  type: 'borrowed_in',
  itemsDescription: 'sugar',
  amount: new Prisma.Decimal(75),
  note: null,
  date: day,
  deletedAt: null,
  createdAt: day,
  updatedAt: day,
};
const db = prisma as unknown as Record<string, Record<string, Mock>>;

const saves = [
  {
    name: 'a debt',
    table: 'debtBorrowRecord',
    save: () => createBorrowRecord('acc-1', 'cust-1', day, 75, 'sugar', undefined, id),
    owner: { id, accountId: 'acc-1', customerId: 'cust-1', deletedAt: null },
  },
  {
    name: 'a payment',
    table: 'debtPayment',
    save: async () => (await createPayment('acc-1', 'cust-1', day, 75, undefined, id)).payment,
    owner: { id, accountId: 'acc-1', customerId: 'cust-1', deletedAt: null },
  },
  {
    name: 'extra money',
    table: 'fundingEntry',
    save: () => createFunding('acc-1', day, 'borrowed_in', 75, undefined, id),
    owner: { id, accountId: 'acc-1', deletedAt: null },
  },
  {
    name: 'a customer',
    table: 'debtCustomer',
    save: () => createCustomer('acc-1', { name: 'Abebe', id }),
    owner: { id, accountId: 'acc-1', deletedAt: null },
  },
];

describe.each(saves)('saving $name with an id chosen by the app', ({ table, save, owner }) => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.debtCustomer.findUnique.mockResolvedValue(row);
    db[table].create.mockResolvedValue(row);
    // 75 was taken and 75 was paid: a repeated payment must not fail for being too large.
    const paid = { _sum: { amount: new Prisma.Decimal(75) } };
    db.debtBorrowRecord.aggregate.mockResolvedValue(paid);
    db.debtPayment.aggregate.mockResolvedValue(
      table === 'debtPayment' ? { _sum: { amount: null } } : paid
    );
  });

  it('creates it with that id the first time', async () => {
    db[table].findFirst.mockResolvedValue(null);
    expect((await save()).id).toBe(id);
    expect(db[table].create.mock.calls[0][0].data.id).toBe(id);
  });

  it('gives back the saved one the second time, only from the same account', async () => {
    db[table].findFirst.mockResolvedValue(row);
    db.debtPayment.aggregate.mockResolvedValue({ _sum: { amount: new Prisma.Decimal(75) } });
    expect((await save()).id).toBe(id);
    expect(db[table].create).not.toHaveBeenCalled();
    expect(db[table].findFirst).toHaveBeenCalledWith({ where: owner });
  });
});
