import { User } from "@prisma/client";
import { IJwtPayload } from "@/server/types";
import { UserResponseDTO } from "./auth.response";

export const toUserResponse = (user: User): UserResponseDTO => {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phoneNumber: user.phoneNumber,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

export const toJwtPayload = (user: User): IJwtPayload => {
  return {
    id: user.id,
    email: user.email,
  };
};
