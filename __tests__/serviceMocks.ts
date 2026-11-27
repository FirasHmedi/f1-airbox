// Shared mocks so game services can be imported without Firebase or native modules.
jest.mock('firebase/database', () => ({
  get: jest.fn(),
  ref: jest.fn(),
  set: jest.fn(),
}));
jest.mock('../src/config/firebase', () => ({ database: {} }));
jest.mock('../src/utils/storage', () => ({
  incrementTotalGamePlays: jest.fn(),
}));
jest.mock('../src/services/userIdService', () => ({
  getUserId: jest.fn(async () => 'test-user'),
}));

export {};
