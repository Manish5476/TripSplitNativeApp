const path = require('path');

module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/src/**/*.test.ts'],
  testPathIgnorePatterns: ['financial_regression\\.test\\.ts$'],
  transform: {
    '^.+\\.tsx?$': ['babel-jest', { configFile: path.resolve(__dirname, 'babel.config.cjs') }],
  },
};
