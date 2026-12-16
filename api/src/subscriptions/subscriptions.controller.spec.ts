import { ServiceUnavailableException } from '@nestjs/common';
import { SubscriptionsController } from './subscriptions.controller';

describe('SubscriptionsController', () => {
  const subscriptionsService = {
    initiateCheckout: jest.fn(),
    simulatePayment: jest.fn(),
    confirmPaymentSuccess: jest.fn(),
  } as any;

  let controller: SubscriptionsController;
  const originalEnv = process.env.ENABLE_ONLINE_SUBSCRIPTION_PURCHASE;

  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.ENABLE_ONLINE_SUBSCRIPTION_PURCHASE;
    controller = new SubscriptionsController(subscriptionsService);
  });

  afterAll(() => {
    if (originalEnv === undefined) {
      delete process.env.ENABLE_ONLINE_SUBSCRIPTION_PURCHASE;
    } else {
      process.env.ENABLE_ONLINE_SUBSCRIPTION_PURCHASE = originalEnv;
    }
  });

  it('blocks online checkout when online purchase is disabled', async () => {
    await expect(
      controller.checkout('user-1', { tier: 'MONTHLY', provider: 'PAYME' } as any),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(subscriptionsService.initiateCheckout).not.toHaveBeenCalled();
  });

  it('blocks simulate-payment when online purchase is disabled', async () => {
    await expect(
      controller.simulatePayment('user-1', { transactionId: 'tx-1' }),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(subscriptionsService.simulatePayment).not.toHaveBeenCalled();
  });

  it('blocks payment success confirmation when online purchase is disabled', async () => {
    await expect(
      controller.paymentSuccess('user-1', { transactionId: 'tx-1' }),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(subscriptionsService.confirmPaymentSuccess).not.toHaveBeenCalled();
  });
});
