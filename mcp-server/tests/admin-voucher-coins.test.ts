import { describe, it, expect, vi } from 'vitest';
import { createMinnaUzMcpServer, securityContextStorage } from '../src/server.js';
import { SecurityContext, McpSecurityError } from '../src/core/security-context.js';
import { MinnaUzApiClient } from '../src/services/api-client.js';

function makeCtx(role: string, scopes: string[]) {
  return new SecurityContext({
    requestId: `req-${role}`,
    rawBearerToken: 'tok',
    user: { id: 'x1', email: 'x@minna.uz', role: role as any, isPro: true },
    scopes,
  });
}

describe('admin_update_voucher', () => {
  it('blocks non-admin (TEACHER/USER) even with admin:finance scope', async () => {
    const api = { adminUpdateVoucher: vi.fn() } as unknown as MinnaUzApiClient;
    const { server } = createMinnaUzMcpServer(api);
    const handler = (server as any)._registeredTools['admin_update_voucher'];

    await securityContextStorage.run(makeCtx('TEACHER', ['admin:finance']), async () => {
      await expect(
        handler.handler({ voucherId: 'v1', maxUses: 5, confirm: true })
      ).rejects.toThrow(/ADMIN, SUPER_ADMIN/);
    });
    expect(api.adminUpdateVoucher).not.toHaveBeenCalled();
  });

  it('requires write scope admin:finance', async () => {
    const api = { adminUpdateVoucher: vi.fn() } as unknown as MinnaUzApiClient;
    const { server } = createMinnaUzMcpServer(api);
    const handler = (server as any)._registeredTools['admin_update_voucher'];

    await securityContextStorage.run(makeCtx('ADMIN', ['admin:read']), async () => {
      await expect(
        handler.handler({ voucherId: 'v1', maxUses: 5, confirm: true })
      ).rejects.toThrow(/admin:finance/);
    });
    expect(api.adminUpdateVoucher).not.toHaveBeenCalled();
  });

  it('requires explicit confirmation', async () => {
    const api = { adminUpdateVoucher: vi.fn() } as unknown as MinnaUzApiClient;
    const { server } = createMinnaUzMcpServer(api);
    const handler = (server as any)._registeredTools['admin_update_voucher'];

    await securityContextStorage.run(makeCtx('ADMIN', ['admin:finance']), async () => {
      await expect(
        handler.handler({ voucherId: 'v1', maxUses: 5 })
      ).rejects.toThrow(/requires explicit confirmation/);
    });
    expect(api.adminUpdateVoucher).not.toHaveBeenCalled();
  });

  it('calls API with voucherId and only provided fields when confirmed (ADMIN & SUPER_ADMIN)', async () => {
    const api = {
      adminUpdateVoucher: vi.fn().mockResolvedValue({ id: 'v1', maxUses: 5 }),
    } as unknown as MinnaUzApiClient;
    const { server } = createMinnaUzMcpServer(api);
    const handler = (server as any)._registeredTools['admin_update_voucher'];

    await securityContextStorage.run(makeCtx('ADMIN', ['admin:finance']), async () => {
      const res = await handler.handler({ voucherId: 'v1', maxUses: 5, confirm: true });
      expect(JSON.parse(res.content[0].text).maxUses).toBe(5);
    });

    expect(api.adminUpdateVoucher).toHaveBeenCalledWith(
      'v1',
      expect.objectContaining({ maxUses: 5 }),
      'tok'
    );
  });
});

describe('admin_list_user_coin_transactions', () => {
  it('is read-only and needs admin:read, no confirmation', async () => {
    const api = {
      adminListUserCoinTransactions: vi.fn().mockResolvedValue({
        userId: 'u1',
        currentCoins: 100,
        transactions: [],
      }),
    } as unknown as MinnaUzApiClient;
    const { server } = createMinnaUzMcpServer(api);
    const handler = (server as any)._registeredTools['admin_list_user_coin_transactions'];

    await securityContextStorage.run(makeCtx('ADMIN', ['admin:read']), async () => {
      const res = await handler.handler({ userId: 'u1', limit: 10 });
      expect(JSON.parse(res.content[0].text).currentCoins).toBe(100);
    });

    expect(api.adminListUserCoinTransactions).toHaveBeenCalledWith('u1', 10, 'tok');
  });

  it('blocks non-admin', async () => {
    const api = { adminListUserCoinTransactions: vi.fn() } as unknown as MinnaUzApiClient;
    const { server } = createMinnaUzMcpServer(api);
    const handler = (server as any)._registeredTools['admin_list_user_coin_transactions'];

    await securityContextStorage.run(makeCtx('USER', ['admin:read']), async () => {
      await expect(handler.handler({ userId: 'u1', limit: 10 })).rejects.toBeInstanceOf(
        McpSecurityError
      );
    });
    expect(api.adminListUserCoinTransactions).not.toHaveBeenCalled();
  });
});
