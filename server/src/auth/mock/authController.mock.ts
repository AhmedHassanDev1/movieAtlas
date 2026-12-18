export const authServiceMock = {
    revokeSession: jest.fn(),
    signUp: jest.fn(),
    logIn: jest.fn(),
    VerificationEmail: jest.fn(),
    generateRefreshAndAccessTokens: jest.fn(),
};