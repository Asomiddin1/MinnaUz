import { describe, it, expect, vi } from 'vitest';
import { createMinnaUzMcpServer, securityContextStorage } from '../src/server.js';
import { SecurityContext, McpSecurityError } from '../src/core/security-context.js';
import { MinnaUzApiClient } from '../src/services/api-client.js';

describe('Phase 4 & 5 Tier 2/3/4 Tool Authorization & Confirmation', () => {
  it('blocks Tier 3 teacher tool for regular USER even if scope is spoofed in context', async () => {
    const mockApiClient = {
      getTeacherStats: vi.fn(),
    } as unknown as MinnaUzApiClient;
    const { server } = createMinnaUzMcpServer(mockApiClient);
    const handler = (server as any)._registeredTools['teacher_get_stats'];

    const userCtx = new SecurityContext({
      requestId: 'r1',
      rawBearerToken: 'tok',
      user: { id: 'u1', email: 'u@minna.uz', role: 'USER', isPro: true },
      scopes: ['teacher:read'],
    });

    await securityContextStorage.run(userCtx, async () => {
      await expect(handler.handler({})).rejects.toThrow(McpSecurityError);
    });
    expect(mockApiClient.getTeacherStats).not.toHaveBeenCalled();
  });

  it('allows ADMIN on Tier 4 finance tools, blocks TEACHER, and enforces confirmation', async () => {
    const mockApiClient = {
      adminAdjustUserCoins: vi.fn().mockResolvedValue({ coins: 200 }),
    } as unknown as MinnaUzApiClient;
    const { server } = createMinnaUzMcpServer(mockApiClient);
    const handler = (server as any)._registeredTools['admin_adjust_user_coins'];

    const teacherCtx = new SecurityContext({
      requestId: 'r2',
      rawBearerToken: 'tok',
      user: { id: 't1', email: 't@minna.uz', role: 'TEACHER', isPro: true },
      scopes: ['admin:finance'],
    });

    await securityContextStorage.run(teacherCtx, async () => {
      await expect(
        handler.handler({ userId: 'u1', delta: 50, reason: 'test', confirm: true })
      ).rejects.toThrow(/ADMIN, SUPER_ADMIN/);
    });

    const adminCtx = new SecurityContext({
      requestId: 'r3',
      rawBearerToken: 'tok',
      user: { id: 'a1', email: 'a@minna.uz', role: 'ADMIN', isPro: true },
      scopes: ['admin:finance'],
    });

    await securityContextStorage.run(adminCtx, async () => {
      await expect(
        handler.handler({ userId: 'u1', delta: 50, reason: 'test' })
      ).rejects.toThrow(/requires explicit confirmation/);

      const ok = await handler.handler({
        userId: 'u1',
        delta: 50,
        reason: 'bonus',
        confirm: true,
      });
      expect(JSON.parse(ok.content[0].text).coins).toBe(200);
    });
  });

  it('restricts promoting/creating ADMIN or SUPER_ADMIN roles in admin_update_user to SUPER_ADMIN only', async () => {
    const mockApiClient = {
      adminUpdateUser: vi.fn().mockResolvedValue({ id: 'u1', role: 'ADMIN' }),
    } as unknown as MinnaUzApiClient;
    const { server } = createMinnaUzMcpServer(mockApiClient);
    const handler = (server as any)._registeredTools['admin_update_user'];

    const adminCtx = new SecurityContext({
      requestId: 'r-admin-role',
      rawBearerToken: 'tok',
      user: { id: 'a1', email: 'a@minna.uz', role: 'ADMIN', isPro: true },
      scopes: ['admin:users'],
    });

    await securityContextStorage.run(adminCtx, async () => {
      await expect(
        handler.handler({ userId: 'u1', role: 'ADMIN', confirm: true })
      ).rejects.toThrow(/Only SUPER_ADMIN/);

      // Regular user role update by ADMIN succeeds
      await handler.handler({ userId: 'u1', role: 'TEACHER', confirm: true });
      expect(mockApiClient.adminUpdateUser).toHaveBeenCalledWith(
        'u1',
        { fullName: undefined, role: 'TEACHER', isVerified: undefined },
        'tok'
      );
    });

    const superCtx = new SecurityContext({
      requestId: 'r-super-role',
      rawBearerToken: 'tok',
      user: { id: 's1', email: 's@minna.uz', role: 'SUPER_ADMIN', isPro: true },
      scopes: ['admin:users'],
    });

    await securityContextStorage.run(superCtx, async () => {
      const ok = await handler.handler({ userId: 'u1', role: 'ADMIN', confirm: true });
      expect(JSON.parse(ok.content[0].text).role).toBe('ADMIN');
    });
  });

  it('enforces write:tests and confirmation on Tier 2 submit_test_answers', async () => {
    const mockApiClient = {
      submitTestAnswers: vi.fn().mockResolvedValue({ score: 150, isPassed: true }),
    } as unknown as MinnaUzApiClient;
    const { server } = createMinnaUzMcpServer(mockApiClient);
    const handler = (server as any)._registeredTools['submit_test_answers'];

    const readOnlyCtx = new SecurityContext({
      requestId: 'r4',
      rawBearerToken: 'tok',
      user: { id: 'u1', email: 'u@minna.uz', role: 'USER', isPro: false },
      scopes: ['read:tests'],
    });

    await securityContextStorage.run(readOnlyCtx, async () => {
      await expect(
        handler.handler({ testId: 't1', answers: [], confirm: true })
      ).rejects.toThrow(/write:tests/);
    });

    const writeCtx = new SecurityContext({
      requestId: 'r5',
      rawBearerToken: 'tok',
      user: { id: 'u1', email: 'u@minna.uz', role: 'USER', isPro: false },
      scopes: ['write:tests'],
    });

    await securityContextStorage.run(writeCtx, async () => {
      await expect(
        handler.handler({ testId: 't1', answers: [] })
      ).rejects.toThrow(/confirmation/);

      const res = await handler.handler({ testId: 't1', answers: [], confirm: true });
      expect(JSON.parse(res.content[0].text).isPassed).toBe(true);
    });
  });
});
