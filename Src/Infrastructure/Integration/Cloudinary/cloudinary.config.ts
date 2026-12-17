import { v2 as cloudinary } from 'cloudinary'
import { loadEnv } from '../../../Config/env.config'
cloudinary.config({
  cloud_name: loadEnv.CLOUD_NAME,
  api_key: loadEnv.CLOUD_API_KEY,
  api_secret: loadEnv.CLOUD_API_SECRET,
  secure: true,
})

export default cloudinary
