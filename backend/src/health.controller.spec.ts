import { HealthController } from './health.controller';

describe('HealthController', () => {
  const controller = new HealthController();

  it('returns an ok health payload', () => {
    expect(controller.getHealth()).toEqual({ status: 'ok' });
  });
});
