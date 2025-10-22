/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/*.e2e.test.ts'], 
  setupFilesAfterEnv: ['./test/setup-e2e.ts'],
  testTimeout: 15000, 
};