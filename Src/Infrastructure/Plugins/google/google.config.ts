import { OAuth2Client } from 'google-auth-library'
import { loadEnv } from '../../../Config/env.config'

export const googleClient = new OAuth2Client(loadEnv.GOOGLE_CLIENT_ID)
