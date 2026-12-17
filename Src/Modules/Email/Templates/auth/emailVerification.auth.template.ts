import { IEmail } from '../../IEmail'

export const emailVerificationTemplate = (
  data: IEmail.EmailVerificationData,
) => ({
  subject: 'Verify Your Email Address | OrbitDrive',
  html: `
    <div>
      <h2>Welcome to OrbitDrive!</h2>
      <p>Hello ${data.name},</p>
      <p>
        Thank you for creating an OrbitDrive account.
        Please verify your email address using the
        verification code below.
      </p>
      <h1>${data.otp}</h1>
      <p>
        This verification code expires in
        ${data.expiresInMinutes} minutes.
      </p>
      <p>
        If you did not create an OrbitDrive account,
        you can safely ignore this email.
      </p>
      <p>
        Regards,<br/>
        OrbitDrive Team
      </p>
    </div>`,
  text: `Welcome to OrbitDrive!

    Hello ${data.name},

    Thank you for creating an OrbitDrive account.

    Your email verification OTP is: ${data.otp}

    This code expires in ${data.expiresInMinutes} minutes.

    If you did not create an account, please ignore this email.

    OrbitDrive Team`,
})
