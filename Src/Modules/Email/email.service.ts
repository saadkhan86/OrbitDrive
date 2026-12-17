import { loadEnv } from '../../Config/env.config.js'
import transporter from '../../Infrastructure/Mail/Config/transporter.config.js'
import { EmailJobData } from '../../Infrastructure/Queue/Types/jobs.types.js'
import { EmailType } from './email.type.js'

import { emailVerificationTemplate } from './Templates/auth/emailVerification.auth.template.js'
import { resetPasswordTemplate } from './Templates/auth/passwordReset.auth.template.js'
import { welcomeTemplate } from './Templates/auth/welcome.auth.template.js'
import { organizationInvitationTemplate } from './Templates/organizationInvitation/organizationInvitation.template.js'

class EmailService {
  private async send(payload: EmailType['emailPayload']): Promise<void> {
    transporter.sendMail({
      from: `"Orbit Drive" <${loadEnv.EMAIL_USER}>`,
      ...payload,
    })
  }

  public async sendEmailVerificationEmail(
    data: EmailJobData['email-verification-job'],
  ) {
    return this.send({
      to: data.email,
      ...emailVerificationTemplate(data),
    })
  }

  public async sendPasswordResetEmail(
    data: EmailJobData['password-reset-job'],
  ) {
    return this.send({
      to: data.email,
      ...resetPasswordTemplate(data),
    })
  }

  public async sendWelcomeEmail(data: EmailJobData['user-welcome-job']) {
    return this.send({
      to: data.email,
      ...welcomeTemplate(data),
    })
  }

  public async sendOrganizationInvitationEmail(
    data: EmailJobData['organization-invitation-job'],
  ) {
    const invitationUrl = `${loadEnv.APP_URL}/verify?type=invitation&token=${encodeURIComponent(data.token)}`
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
