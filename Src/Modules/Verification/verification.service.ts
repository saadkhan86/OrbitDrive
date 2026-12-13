import { hash, randomInt } from "node:crypto";
import { Constants } from "../../Constants/constants";
import { CustomError } from "../../ErrorHandler/CustomError";
import { addEmailJob } from "../../Queues/email.queue";
import { tokenUtils } from "../../Utils/authToken.utils";
import AuthRepo from "../Auth/Auth.repo";
import UserRepo from "../User/User.repo";
import { VVerification } from "./verification.validator";
import { redisTokenUtils } from "../../Utils/redis.utils";

export const verificationService = {
  verifyEmailVerification: async (query: VVerification.query) => {
    const hashedToken = await tokenUtils.hashToken(query.token!);
    const session = await redisTokenUtils.get<{ userId: string }>("verify-email", hashedToken);
    if (!session)
      throw new CustomError(
        410,
        "Expired token",
        "EXPIRED_TOKEN",
      );
    const updatedUser = await AuthRepo.updateIsEmailVerified({ userId: session.userId });
    if (!updatedUser)
      throw new CustomError(
        500,
        "something went wrong while verifying email",
        "COULD_NOT_VERIFY",
      );
    await redisTokenUtils.delete("verify-email", hashedToken);
    await redisTokenUtils.delete("verify-email", session.userId);
    return true;
  },
  resendEmailVerification: async (query: VVerification.query) => {
    const user = await UserRepo.findByEmail({ email: query.email! });
    if (!user)
      throw new CustomError(
        404,
        "User not found associated with this email",
        "USER_NOT_FOUND",
      );

    if (user.isEmailVerified)
      throw new CustomError(409, "Email already verified", "ALREADY_VERIFIED");
    const session = await redisTokenUtils.get("verify-email", user.id);
    if (session)
      throw new CustomError(
        409,
        "OTP already sent",
        "ALREADY_SENT",
      );
    const otp = randomInt(100000, 1000000).toString()
    const hashedToken = await tokenUtils.hashToken(otp);
    await redisTokenUtils.set("verify-email", hashedToken, { userId: user.id });
    await redisTokenUtils.set("verify-email", user.id, { hashedToken });
    await addEmailJob("verify-email", {
      email: user.email,
      fullName: user.fullName,
      verificationToken: otp,
      expiresIn: Constants.tokenExpireTime,
    });
    return true;
  },
  passwordResetVerification: async (body: VVerification.passwordReset) => {
    const hashedToken = await tokenUtils.hashToken(body.token)
    const session = await redisTokenUtils.get<{ userId: string }>("password-reset", hashedToken)
    if (!session || !session.userId) {
      throw new CustomError(400, "OTP has been expired", "EXPIRED_TOKEN")
    }
    await redisTokenUtils.delete("password-reset", hashedToken)
    await redisTokenUtils.delete("password-reset", session.userId)
    const hashedUserId = await tokenUtils.hashToken(session.userId)
    await redisTokenUtils.set("password-reset", hashedUserId, { userId: session.userId })
    return hashedUserId;
  }
};
