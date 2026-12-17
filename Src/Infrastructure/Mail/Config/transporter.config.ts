import nodemailer from 'nodemailer'
import { loadEnv } from '../../../Config/env.config'
const transporter = nodemailer.createTransport({
  service: 'gmail',
  pool: true,
  maxConnections: 3,
  auth: {
    user: loadEnv.EMAIL_USER,
    pass: loadEnv.EMAIL_PASSWORD,
  },
})
export default transporter
