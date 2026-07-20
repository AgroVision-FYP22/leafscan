module.exports = {
  preset: "jest-expo",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  transformIgnorePatterns: [
    "node_modules/(?!(react-native|@react-native|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-navigation|@react-navigation/.*))",
  ],
  moduleNameMapper: {
    "\\.(png|jpg|jpeg|gif|svg)$": "<rootDir>/test/__mocks__/fileMock.js",
    "^@env$": "<rootDir>/test/__mocks__/envMock.js",
    "^mime$": "<rootDir>/test/__mocks__/mimeMock.js",
  },
  testPathIgnorePatterns: ["/node_modules/", "/android/", "/ios/"],
  globals: {
    __DEV__: true,
  },
  reporters: [
    "default",
    [
      "jest-html-reporters",
      {
        publicPath: "<rootDir>/test-results",
        filename: "report.html",
        expand: true,
        pageTitle: "Jest Test Results",
        darkTheme: true,
        hideIcon: true,
        inlineSource: true
      },
    ],
  ],
};
