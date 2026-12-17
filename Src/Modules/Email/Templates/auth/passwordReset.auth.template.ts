import { IEmail } from '../../IEmail'

export const resetPasswordTemplate = (data: IEmail.ResetPasswordData) => ({
  subject: 'Password Reset OTP | OrbitDrive',
  html: `
    <div>
      <h2>Password Reset Request</h2>

      <p>Hello ${data.name},</p>

      <p>
        We received a request to reset your
        OrbitDrive account password.
      </p>

      <p>Your verification code is:</p>

      <h1>${data.otp}</h1>

      <p>
        This OTP expires in ${data.expiresInMinutes} minutes.
      </p>

      <p>
        If you did not request this, please ignore
        this email and secure your account.
      </p>

      <p>Regards,<br/>OrbitDrive Team</p>
    </div>`,
  text: `Hello ${data.name},

  Your OrbitDrive password reset OTP is: ${data.otp}

    This OTP expires in ${data.expiresInMinutes} minutes.

    If you did not request this, please ignore this email.

    OrbitDrive Team`,
})
