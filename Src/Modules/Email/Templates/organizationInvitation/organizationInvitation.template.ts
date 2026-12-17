import { EmailJobData } from '../../../../Infrastructure/Queue/Types/jobs.types'

export const organizationInvitationTemplate = (
  data: EmailJobData['organization-invitation-job'] & {
    invitationUrl: string
  },
) => ({
  subject: `You Have Been Invited to Join ${data.name} | OrbitDrive`,
  html: `
    <div>
      <h2>You're Invited to OrbitDrive!</h2>
      <p>Hello ${data.name},</p>
      <p>
        You have been invited to join an organization on OrbitDrive.
        Please click the link below to accept your invitation.
      </p>
      <p>
        <a href="${data.invitationUrl}">Accept Invitation</a>
      </p>
      <p>
        This invitation expires in ${data.expiresIn}.
      </p>
      <p>
        If you were not expecting this invitation,
        you can safely ignore this email.
      </p>
      <p>
        Regards,<br/>
        OrbitDrive Team
      </p>
    </div>`,
  text: `You're Invited to OrbitDrive!

    Hello ${data.name},

    You have been invited to join an organization on OrbitDrive.

    Accept your invitation using the link below:
    ${data.invitationUrl}

    This invitation expires in ${data.expiresIn}.

    If you were not expecting this invitation, please ignore this email.

    OrbitDrive Team`,
})
