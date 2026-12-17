import cloudinary from '../Config/coudinary.config'

export const cloudinaryService = {
  upload: async (data: { userId: string; image: string }): Promise<string> => {
    const upload = await cloudinary.uploader.upload(data.image, {
      folder: 'OrbitDrive/users',
      public_id: `${data.userId}/profile`,
      overwrite: true,
      invalidate: true,
      resource_type: 'image',
    })
    return upload.url
  },
}
