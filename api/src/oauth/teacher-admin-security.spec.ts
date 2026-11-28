import { ForbiddenException, BadRequestException } from '@nestjs/common';
import { TeacherService } from '../teacher/teacher.service';
import { AdminMcpController } from '../admin/admin-mcp.controller';

describe('Phase 5 Teacher Ownership & Super Admin Audit Security', () => {
  it('blocks TeacherService.getStudentDetail and sendStudentFeedback when student is not assigned to teacher', async () => {
    const prisma: any = {
      groupMember: { findFirst: jest.fn().mockResolvedValue(null) },
      userLessonProgress: { findFirst: jest.fn().mockResolvedValue(null) },
      user: { findUnique: jest.fn() },
    };

    const service = new TeacherService(prisma);

    await expect(
      service.getStudentDetail('other-student', 'teacher-1'),
    ).rejects.toThrow(ForbiddenException);

    await expect(
      service.sendStudentFeedback('teacher-1', {
        studentId: 'other-student',
        comment: 'Unauthorized feedback',
      }),
    ).rejects.toThrow(ForbiddenException);

    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('allows AdminMcpController.adjustUserCoins for SUPER_ADMIN, rejects negative balance, and writes McpAuditLog', async () => {
    const prisma: any = {
      user: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'u-1',
          email: 'u1@minna.uz',
          coins: 50,
        }),
        update: jest.fn().mockResolvedValue({
          id: 'u-1',
          email: 'u1@minna.uz',
          coins: 150,
        }),
      },
      coinTransaction: {
        create: jest.fn().mockResolvedValue({}),
      },
      $transaction: jest.fn(async (cb: any) => cb(prisma)),
    };
    const auditService: any = {
      log: jest.fn().mockResolvedValue(undefined),
    };

    const controller = new AdminMcpController(prisma, auditService);

    await expect(
      controller.adjustUserCoins(
        { id: 'super-1' },
        { userId: 'u-1', delta: -100, reason: 'Excess deduction' },
      ),
    ).rejects.toThrow(BadRequestException);

    const res = await controller.adjustUserCoins(
      { id: 'super-1', mcpGrantId: 'grant-1' },
      { userId: 'u-1', delta: 100, reason: 'Competition reward' },
    );
    expect(res.coins).toBe(150);
    expect(auditService.log).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'super-1',
        tier: 4,
        action: 'ADMIN_COINS_ADJUSTED',
        status: 'SUCCESS',
      }),
    );
  });
});
