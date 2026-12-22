// Demo accounts published on the saucedemo login page
const PASSWORD = process.env.SAUCE_PASSWORD || 'secret_sauce';

export const users = {
  standard: { username: 'standard_user', password: PASSWORD },
  lockedOut: { username: 'locked_out_user', password: PASSWORD },
  problem: { username: 'problem_user', password: PASSWORD },
  performanceGlitch: { username: 'performance_glitch_user', password: PASSWORD },
  error: { username: 'error_user', password: PASSWORD },
  visual: { username: 'visual_user', password: PASSWORD },
  invalid: { username: 'wrong_user', password: 'wrong_password' },
};
