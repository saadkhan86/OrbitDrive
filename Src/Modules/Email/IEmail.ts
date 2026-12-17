export declare namespace IEmail {
  interface EmailPayload {
    to: string
    subject: string
    text: string
    html: string
  }
  interface ResetPasswordData {
    name: string
    otp: string
    expiresInMinutes: number
  }
  interface WelcomeEmailData {
    name: string
    loginUrl: string
  }
  interface EmailVerificationData {
    name: string
    otp: string
    expiresInMinutes: number
  }
}
