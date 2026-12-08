import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AdminMcpController } from './admin-mcp.controller';

describe('AdminMcpController', () => {
  let controller: AdminMcpController;
  let prisma: any;
  let audit: { log: jest.Mock };
  const actor = { id: 'admin-1', mcpGrantId: 'grant-1' };

  beforeEach(() => {
    prisma = {
      voucher: {
        findUnique: jest.fn(),
        update: jest.fn(),
        create: jest.fn(),
      },
      user: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      coinTransaction: { create: jest.fn() },
      $transaction: jest.fn(),
    };
    audit = { log: jest.fn().mockResolvedValue(undefined) };
    controller = new AdminMcpController(prisma, audit as any);
  });

  describe('updateVoucher', () => {
    const existing = {
      id: 'v1',
      usedCount: 3,
      maxUses: 5,
      discountPercent: null,
      bonusCoins: null,
      expiresAt: null,
    };

    it('throws NotFound when voucher is missing', async () => {
      prisma.voucher.findUnique.mockResolvedValue(null);
      await expect(
        controller.updateVoucher('x', actor, { maxUses: 10 }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('rejects maxUses below usedCount', async () => {
      prisma.voucher.findUnique.mockResolvedValue(existing);
      await expect(
        controller.updateVoucher('v1', actor, { maxUses: 2 }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.voucher.update).not.toHaveBeenCalled();
    });

    it('rejects discountPercent out of range', async () => {
      prisma.voucher.findUnique.mockResolvedValue(existing);
      await expect(
        controller.updateVoucher('v1', actor, { discountPercent: 150 }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('rejects invalid expiresAt', async () => {
      prisma.voucher.findUnique.mockResolvedValue(existing);
      await expect(
        controller.updateVoucher('v1', actor, { expiresAt: 'not-a-date' }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('rejects empty update body', async () => {
      prisma.voucher.findUnique.mockResolvedValue(existing);
      await expect(controller.updateVoucher('v1', actor, {})).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('updates valid fields and writes audit log', async () => {
      prisma.voucher.findUnique.mockResolvedValue(existing);
      prisma.voucher.update.mockResolvedValue({ ...existing, maxUses: 10 });
      const res = await controller.updateVoucher('v1', actor, {
        maxUses: 10,
        expiresAt: null,
      });
      expect(prisma.voucher.update).toHaveBeenCalledWith({
        where: { id: 'v1' },
        data: { maxUses: 10, expiresAt: null },
      });
      expect(res.maxUses).toBe(10);
      expect(audit.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'ADMIN_VOUCHER_UPDATED', status: 'SUCCESS' }),
      );
    });
  });

  describe('adjustUserCoins', () => {
    const body = { userId: 'u1', delta: 50, reason: ' bonus ' };

    it('applies delta, records balanceBefore/After and logs success', async () => {
      const tx = {
        user: {
          findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'a@b', coins: 100 }),
          update: jest.fn().mockResolvedValue({ id: 'u1', email: 'a@b', coins: 150 }),
        },
        coinTransaction: { create: jest.fn() },
      };
      prisma.$transaction.mockImplementation((fn: any) => fn(tx));

      const res = await controller.adjustUserCoins(actor, body as any);

      expect(res).toEqual({ id: 'u1', email: 'a@b', coins: 150 });
      expect(tx.coinTransaction.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ amount: 50, description: 'bonus' }),
      });
      expect(audit.log).toHaveBeenCalledTimes(1);
      expect(audit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'ADMIN_COINS_ADJUSTED',
          status: 'SUCCESS',
          metadata: expect.objectContaining({ balanceBefore: 100, balanceAfter: 150 }),
        }),
      );
    });

    it('logs DENIED and rethrows when balance would go negative', async () => {
      const tx = {
        user: {
          findUnique: jest.fn().mockResolvedValue({ id: 'u1', email: 'a@b', coins: 10 }),
          update: jest.fn(),
        },
        coinTransaction: { create: jest.fn() },
      };
      prisma.$transaction.mockImplementation((fn: any) => fn(tx));

      await expect(
        controller.adjustUserCoins(actor, { ...body, delta: -50 } as any),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.user.update).not.toHaveBeenCalled();
      expect(audit.log).toHaveBeenCalledTimes(1);
      expect(audit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'ADMIN_COINS_ADJUST_REJECTED',
          status: 'DENIED',
          metadata: expect.objectContaining({ reasonCode: 'NEGATIVE_BALANCE' }),
        }),
      );
    });

    it('logs DENIED when user not found', async () => {
      const tx = {
        user: { findUnique: jest.fn().mockResolvedValue(null), update: jest.fn() },
        coinTransaction: { create: jest.fn() },
      };
      prisma.$transaction.mockImplementation((fn: any) => fn(tx));

      await expect(controller.adjustUserCoins(actor, body as any)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(audit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'DENIED',
          metadata: expect.objectContaining({ reasonCode: 'USER_NOT_FOUND' }),
        }),
      );
    });

    it('rejects zero delta before touching the DB', async () => {
      await expect(
        controller.adjustUserCoins(actor, { ...body, delta: 0 } as any),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });
  });
});
