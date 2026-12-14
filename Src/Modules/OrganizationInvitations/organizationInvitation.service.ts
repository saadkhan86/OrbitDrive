import { db } from "../../Database";
import { CustomError } from "../../ErrorHandler/CustomError";
import { IReply } from "../../Interfaces/IReply";
import { addEmailJob } from "../../Queues/email.queue";
import { scheduleInviteExpiry } from "../../Queues/invite.queue";
import { getIo } from "../../Socket/server.socket";
import { tokenUtils } from "../../Utils/authToken.utils";
import AuditLogRepo from "../AuditLog/AuditLog.repo";
import { VAuth } from "../Auth/auth.validator";
import NotificationRepo from "../Notification/Notification.repo";
import OrganizationRepo from "../Organization/Organization.repo";
import OrganizationMembersRepo from "../OrganizationMember/OrganizationMembers.repo";
import UserRepo from "../User/User.repo";
import OrganizationInvitationRepo from "./OrganizationInvitation.repo";
import { VOrganizationInvitation } from "./organizationInvitation.validator";

export const organizationInvitationService = {
  create: async (
    user: VAuth.userId & VAuth.email,
    param: VOrganizationInvitation.organizationId,
    body: VOrganizationInvitation.create,
  ) => {
    if (body.email.toLowerCase() == user.email.toLowerCase()) {
      throw new CustomError(
        409,
        "You can not create invitation to self",
        "CANNOT_CREATE_INVITATION_TO_SELF",
      );
    }
    const { invitations, count } =
      await OrganizationInvitationRepo
        .query({
          organizationId: param.organizationId,
          search: body.email,
          page: 1,
          limit: 1
        });
    if (
      invitations.length == 1 &&
      (
        invitations[0]?.status == "pending"
        ||
        invitations[0]?.status == "accepted"
      )
    ) {
      throw new CustomError(
        409,
        "Invitation already exists",
        "INVITATION_ALREADY_EXISTS",
      );
    }
    const targetUser = await UserRepo.findByEmail({ email: body.email })
    const token = await tokenUtils.generateToken();
    const tokenHash = await tokenUtils.hashToken(token);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const invitation = await db.transaction(async (tx) => {
      let createdInvitation;
      if (invitations.length === 0) {
        createdInvitation = await OrganizationInvitationRepo.create(tx, {
          organizationId: param.organizationId,
          email: body.email,
          role: body.role,
          tokenHash,
          expiresAt,
          createdBy: user.userId,
        });
      }
      if (invitations[0]) {
        createdInvitation = await OrganizationInvitationRepo.update(tx, {
          id: invitations[0].id,
          role: body.role,
          status: "pending",
          tokenHash,
          expiresAt,
          createdBy: user.userId,
        })
      }
      if (!createdInvitation) throw new CustomError(500, "something went wrong", "SOMETHING_WENT_WRONG")
      await AuditLogRepo.create(tx, {
        organizationId: param.organizationId,
        action: "invite",
        entityType: "organization_invite",
        entityId: createdInvitation.id,
        userId: user.userId,
        metadata: {
          invitedEmail: createdInvitation.email,
          assignedRole: createdInvitation.role,
          expiresAt: createdInvitation.expiresAt,
        },
      });
      if (targetUser) {
        const notification = await NotificationRepo.create(tx, {
          organizationId: param.organizationId,
          userId: targetUser.id,
          title: "Invitation from organization",
          description: "New invitation found. Check your email for further information",
          type: "invitation",
          isRead: false,
          readAt: null
        });
        getIo().to(targetUser.id).emit("new-notification", notification)
      }
      return createdInvitation;
    })

    const organization = await OrganizationRepo.getById({ organizationId: invitation.organizationId });
    if (!organization) {
      throw new CustomError(
        404,
        "Organization Not Found",
        "ORGANIZATION_NOT_FOUND",
      );
    }
    await Promise.all([
      await addEmailJob("organization-invitation", {
        email: invitation.email,
        verificationToken: token,
        expiresIn: 24,
        organizationName: organization.name,
        role: invitation.role,
      }),
      await scheduleInviteExpiry(invitation.id)
    ])
    return {
      invitation,
    };
  },
  query: async (param: VOrganizationInvitation.organizationId, query: VOrganizationInvitation.query): Promise<IReply.queryReturn> => {
    const { invitations, count } = await OrganizationInvitationRepo.query({ ...param, ...query });
    const hasNextPage = count > query.limit
    return { data: invitations, pagination: { limit: query.limit, hasNextPage, totalCount: count } }
  },
  getById: async (param: VOrganizationInvitation.invitationId) => {
    const foundInvitation = await OrganizationInvitationRepo.getById(param);
    if (!foundInvitation) {
      throw new CustomError(
        404,
        "Invitation not found",
        "INVITATION_NOT_FOUND",
      );
    }
    return foundInvitation;
  },
  delete: async (
    user: VAuth.userId,
    param: VOrganizationInvitation.invitationId,
  ) => {
    const foundInvitation = await OrganizationInvitationRepo.getById(param);
    if (!foundInvitation) {
      throw new CustomError(
        404,
        "Invitation not found",
        "INVITATION_NOT_FOUND",
      );
    }
    if (foundInvitation.acceptedAt) {
      throw new CustomError(
        409,
        "Accepted invitation cannot be cancelled",
        "INVITATION_ALREADY_ACCEPTED",
      );
    }
    await db.transaction(async (tx) => {
      await
        OrganizationInvitationRepo
          .update(tx,
            {
              id: param.invitationId,
              organizationId: param.organizationId,
              status: "revoked"
            }
          )
      await
        AuditLogRepo.create(tx, {
          organizationId: foundInvitation.organizationId,
          action: "delete",
          entityType: "organization_invite",
          entityId: foundInvitation.id,
          userId: user.userId,
          metadata: {
            invitedEmail: foundInvitation.email,
            assignedRole: foundInvitation.role,
          },
        });
    })
    return true;
  },
  update: async (user: VAuth.userId & VAuth.email, param: VOrganizationInvitation.invitationId, body: VOrganizationInvitation.update) => {
    const invitation = await OrganizationInvitationRepo.getById({ ...param })
    if (!invitation) {
      throw new CustomError(404, "invitation not found", "NOT_FOUND")
    }
  },
  accept: async (
    user: VAuth.userId & VAuth.email,
    param: VOrganizationInvitation.token,
  ) => {
    const invitation = await OrganizationInvitationRepo.getByTokenHash({
      token: await tokenUtils.hashToken(param.token),
    });
    if (!invitation) {
      throw new CustomError(404, "Invalid invitation token", "INVALID_INVITATION_token");
    }
    if (invitation.acceptedAt) {
      throw new CustomError(
        409,
        "Invitation has already been accepted",
        "INVITATION_ALREADY_ACCEPTED",
      );
    }
    if (invitation.expiresAt && invitation.expiresAt < new Date()) {
      await db.transaction(async (tx) => {
        await OrganizationInvitationRepo.update(tx, { id: invitation.id, status: "expired" })
      })
      throw new CustomError(
        410,
        "Invitation has expired",
        "INVITATION_EXPIRED",
      );
    }
    if (invitation.email.toLowerCase() !== user.email.toLowerCase()) {
      throw new CustomError(
        403,
        "This invitation belongs to a different email",
        "INVITATION_EMAIL_MISMATCH",
      );
    }
    const member = await db.transaction(async (tx) => {
      const accepted = await OrganizationInvitationRepo.update(tx, {
        id: invitation.id,
        status: "accepted",
        organizationId: invitation.organizationId,
        acceptedAt: new Date(),
        expiresAt: null
      });
      if (!accepted) throw new CustomError(500, "something went wrong", "SOMETHING_WENT_WRONG")
      const createdMember =
        await OrganizationMembersRepo.create(tx, {
          organizationId: accepted.organizationId,
          userId: user.userId,
          role: accepted.role,
        });
      await AuditLogRepo.create(
        tx,
        {
          organizationId: invitation.organizationId,
          action: "join",
          entityType: "organization_invite",
          entityId: invitation!.id,
          userId: user.userId,
          metadata: {
            invitedEmail: invitation!.email,
            assignedRole: invitation!.role,
          },
        },
      );
      return createdMember;
    });
    return true;
  },
};
