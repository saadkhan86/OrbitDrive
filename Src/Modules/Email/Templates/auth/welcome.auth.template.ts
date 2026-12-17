import { IEmail } from '../../IEmail'

export const welcomeTemplate = (data: IEmail.WelcomeEmailData) => ({
  subject: "Welcome to OrbitDrive — Let's Get Started!",
  html: `
    <div>
      <h2>Welcome to OrbitDrive!</h2>
      <p>Hello ${data.name},</p>
      <p>
        We\'re excited to have you on board!
        Your email has been verified and your
        OrbitDrive account is ready to use.
      </p>
      <p>
        OrbitDrive helps you manage your organizations,
        teams, clients, deals, tasks, and collaboration
        in one place.
      </p>
      ${data.loginUrl && `<a href="${data.loginUrl}">Get Started</a>`}
      <p>
        We're glad to have you with us.
        Let's build something great together!
      </p>
      <p>
        Regards,<br/>
        OrbitDrive Team
      </p>
    </div>
  `,

  text: `
Welcome to OrbitDrive!

Hello ${data.name},

We're excited to have you on board!

Your email has been verified and your OrbitDrive
account is ready to use.

Manage your organizations, teams, clients, deals,
tasks, and collaboration in one place.

${data.loginUrl ? `Get started: ${data.loginUrl}` : ''}

Let's build something great together!

OrbitDrive Team
  `,
})
