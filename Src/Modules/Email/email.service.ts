import { loadEnv } from '../../Config/env.config'
import transporter from '../../Config/transporter.config'
import { IEmail } from './IEmail'

import { emailVerificationTemplate } from './Templates/auth/emailVerification.auth.template'
import { resetPasswordTemplate } from './Templates/auth/passwordReset.auth.template'
import { welcomeTemplate } from './Templates/auth/welcome.auth.template'

class EmailService {
  private async send(payload: IEmail.EmailPayload) {
    return transporter.sendMail({
      from: `"Orbit Drive" <${loadEnv.EMAIL_USER}>`,
      ...payload,
    })
  }
  public async sendEmailVerificationEmail(
    data: IEmail.EmailVerificationData & { email: string },
  ) {
    return this.send({
      to: data.email,
      ...emailVerificationTemplate(data),
    })
  }
  public async sendPasswordResetEmail(
    data: IEmail.ResetPasswordData & { email: string },
  ) {
    return this.send({
      to: data.email,
      ...resetPasswordTemplate(data),
    })
  }
  public async sendWelcomeEmail(
    data: IEmail.WelcomeEmailData & { email: string },
  ) {
    return this.send({
      to: data.email,
      ...welcomeTemplate(data),
    })
  }
  public async sendOrganizationInvitationEmail(
    data: IEmail.OrganizationInvitationData & { email: string },
  ) {
    const invitationUrl = `${loadEnv.APP_URL}/verify?type=invitation&token=${encodeURIComponent(data.invitationToken)}`

    return this.send({
      to: data.email,
      ...organizationInvitationTemplate({
        ...data,
        invitationUrl,
      }),
    })
  }
}

export const emailService = new EmailService()
