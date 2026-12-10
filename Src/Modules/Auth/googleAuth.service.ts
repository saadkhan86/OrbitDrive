import { googleClient } from "../../Config/google.config";
import { users } from "../../Database/schemas/users.Schema";
import { CustomError } from "../../ErrorHandler/CustomError";
import { tokenUtils } from "../../Utils/authToken.utils";
import UserRepo from "../User/User.repo";
import AuthRepo from "./Auth.repo";
import { VAuth } from "./auth.validator";

export const googleAuthService = {
    googleAuth: async (body: VAuth.googleAuth): Promise<{ refreshToken: string, user: typeof users.$inferSelect }> => {
        const token = body.token
        let googlePayload = null;
        const ticket = await googleClient.verifyIdToken({ idToken: token });
        googlePayload = ticket.getPayload();
        if (!googlePayload || !googlePayload.sub || !googlePayload.email || !googlePayload.email_verified) {
            throw new CustomError(400, "Invalid Google Token", "INVALID_TOKEN");
        }
        let user = await UserRepo.findBypid(googlePayload.sub);
        const refreshToken = await tokenUtils.generateToken();
        if (!user) {
            if (googlePayload.email) {
                const existingUser = await AuthRepo.findByEmail({ email: googlePayload.email })
                const updatedUser = existingUser ? await AuthRepo.updateIsEmailVerified({ userId: existingUser?.id }) : null
                user = existingUser
            }
        }
        if (!user) {
            user = await AuthRepo.create({
                fullName: googlePayload.name,
                email: googlePayload.email,
                isEmailVerified: true,
                provider: "google",
                pid: googlePayload.sub,
                profile: { avatar: googlePayload.picture ?? null, bio: null },
                passwordHash: "google_login",
            })
        }
        if (!user) {
            throw new CustomError(404, "User not found", "USER_NOT_FOUND");
        }
        await AuthRepo.updateRefreshToken({ userId: user.id, refreshToken });
        return { refreshToken, user }

    },
}