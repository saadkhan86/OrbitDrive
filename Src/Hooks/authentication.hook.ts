import { FastifyReply, FastifyRequest } from "fastify";
import { CustomError } from "../ErrorHandler/CustomError";
import AuthRepo from "../Modules/Auth/Auth.repo";
import UserRepo from "../Modules/User/User.repo";
import { tokenUtils } from "../Utils/authToken.utils";
import { googleClient } from "../Config/google.config";

export const authenticate = {
  user: async (request: FastifyRequest, reply: FastifyReply) => {
    const token = request.headers.authorization?.split(" ")[1];
    if (!token) {
      throw new CustomError(401, "Unauthorized", "UNAUTHORIZED");
    }
    let googlePayload = null;
    try {
      const ticket = await googleClient.verifyIdToken({ idToken: token });
      googlePayload = ticket.getPayload();
    } catch {
    }
    if (googlePayload) {
      if (!googlePayload.sub || !googlePayload.email || !googlePayload.email_verified) {
        throw new CustomError(400, "Invalid Google Token", "INVALID_TOKEN");
      }
      let user = await UserRepo.findBypid(googlePayload.sub);
      const refreshToken = await tokenUtils.generateToken();
      const accessToken = await tokenUtils.hashToken(refreshToken);
      if (!user) {
        if (googlePayload.email) {
          const existingUser = await AuthRepo.findByEmail({ email: googlePayload.email })
          const updatedUser = existingUser ? await AuthRepo.updateIsEmailVerified({ userId: existingUser?.id }) : null
          await AuthRepo.updateRefreshToken({ userId: existingUser!.id, refreshToken });
          return reply.status(200).send({
            success: true,
            message: "Signin successfull",
            data: { token: { accessToken, refreshToken }, user: existingUser },
          });
        }
        user = await AuthRepo.create({
          fullName: googlePayload.name,
          email: googlePayload.email,
          isEmailVerified: true,
          provider: "google",
          pid: googlePayload.sub,
          profile: { avatar: googlePayload.picture ?? null, bio: null },
          passwordHash: "google_login",
        });
      }

      if (!user) {
        throw new CustomError(404, "User not found", "USER_NOT_FOUND");
      }
      await AuthRepo.updateRefreshToken({ userId: user.id, refreshToken });
      return reply.status(200).send({
        success: true,
        message: "Signin successfull",
        data: { token: { accessToken, refreshToken, user } },
      });
    }

    const payload = await request.jwtVerify<{ userId: string }>();
    const user = await UserRepo.findById({ userId: payload.userId });
    if (!user || !user.isEmailVerified) {
      throw new CustomError(404, "User Not Found", "USER_NOT_FOUND");
    }
    if (!user.refreshToken) {
      throw new CustomError(401, "Expired token! Try to login", "EXPIRED_TOKEN");
    }
    request.user = {
      userId: user.id,
      email: user.email,
      type: "access",
    };
  },
};