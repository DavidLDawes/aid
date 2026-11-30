module.exports = {
  testEnvironment: './jest-environment-jsdom-with-structuredclone.js',
  setupFiles: ['<rootDir>/jest.setup.js'],
  setupFilesAfterEnv: ['./src/test/setup.ts'],
  moduleNameMapper: {
    '\\.(css|less|scss)$': 'identity-obj-proxy',
  },
  testMatch: ['**/__tests__/**/*.(ts|tsx|js)', '**/*.(test|spec).(ts|tsx|js)'],
  // Resolve babel-jest from this project, not by name: jest-config ships its
  // own babel-jest pinned to @babel/core 7, and Jest prefers that copy for a
  // bare 'babel-jest'. Babel 7 core with the Babel 8 TypeScript preset leaves
  // type annotations in place ("Unexpected token ';'").
  transform: {
    '^.+\\.(ts|tsx)$': require.resolve('babel-jest'),
    '^.+\\.(js|jsx)$': require.resolve('babel-jest'),
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/test/**/*',
  ],
  coverageReporters: ['text', 'lcov'],
};