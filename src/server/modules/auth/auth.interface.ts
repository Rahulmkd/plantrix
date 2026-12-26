import { Prisma, RefreshToken, User } from "@prisma/client";

export interface IAuthRepository {
  getUserById(userId: string): Promise<User | null>;
  getUserByEmail(email: string): Promise<User | null>;

  createUser(data: {
    name: string;
    email: string;
    password: string;
    phoneNumber: string;
  }): Promise<User>;

  updateUser(
    userId: string,
    data: {
      name?: string;
      phoneNumber?: string;
    },
  ): Promise<User>;

  deleteUser(userId: string): Promise<User>;

  createRefreshToken(data: {
    token: string;
    userId: string;
    expiresAt: Date;
  }): Promise<RefreshToken>;

  findRefreshToken(hashedRefreshToken: string): Promise<RefreshToken | null>;
  deleteRefreshTokenByToken(hashedRefreshToken: string): Promise<boolean>;
  deleteAllRefreshTokenByUserId(userId: string): Promise<Prisma.BatchPayload>;
}
