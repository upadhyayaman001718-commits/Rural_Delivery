import argon2 from "argon2";
import { prisma } from "@rural-delivery/database";
import { RegisterInput, LoginInput } from "./auth.validation.js";
import { generateSessionToken, createSessionForUser } from "./session.service.js";

export async function registerUser(input: RegisterInput) {
  const email = input.email ? input.email.toLowerCase().trim() : null;
  const phone = input.phone ? input.phone.trim() : null;

  // Verify CUSTOMER role exists before starting transaction
  const customerRole = await prisma.roles.findUnique({
    where: { name: "CUSTOMER" },
  });

  if (!customerRole) {
    throw Object.assign(new Error("Server configuration error: CUSTOMER role not seeded"), { statusCode: 500 });
  }

  // Hash password with Argon2id
  const passwordHash = await argon2.hash(input.password, {
    type: argon2.argon2id,
  });

  // Generate secure random session token and its SHA-256 hash before transaction
  const { rawToken, tokenHash, expiresAt } = generateSessionToken();

  try {
    // Execute transaction creating User, CustomerProfile, UserRole, and UserSession atomically
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.users.create({
        data: {
          name: input.name.trim(),
          email,
          phone,
          passwordHash,
        },
      });

      await tx.customerProfiles.create({
        data: {
          userId: newUser.id,
        },
      });

      await tx.userRoles.create({
        data: {
          userId: newUser.id,
          roleId: customerRole.id,
        },
      });

      await tx.userSessions.create({
        data: {
          userId: newUser.id,
          tokenHash,
          expiresAt,
        },
      });

      return newUser;
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: "CUSTOMER",
      },
      rawToken,
      expiresAt,
    };
  } catch (error: any) {
    // Handle Prisma unique constraint violation (P2002) safely
    if (error.code === "P2002") {
      const target = error.meta?.target;
      if (Array.isArray(target)) {
        if (target.includes("email")) {
          throw Object.assign(new Error("Email already registered"), { statusCode: 409 });
        }
        if (target.includes("phone")) {
          throw Object.assign(new Error("Phone number already registered"), { statusCode: 409 });
        }
        if (target.includes("tokenHash")) {
          throw Object.assign(new Error("Session generation collision, please try again"), { statusCode: 500 });
        }
      }
      throw Object.assign(new Error("Duplicate field value violates unique constraint"), { statusCode: 409 });
    }
    throw error;
  }
}

export async function loginUser(input: LoginInput) {
  const email = input.email ? input.email.toLowerCase().trim() : null;
  const phone = input.phone ? input.phone.trim() : null;

  // Find user by email or phone
  const user = await prisma.users.findFirst({
    where: {
      OR: [
        ...(email ? [{ email }] : []),
        ...(phone ? [{ phone }] : []),
      ],
    },
    include: {
      userRoles: {
        include: {
          role: true,
        },
      },
    },
  });

  // Generic invalid credentials error to prevent user enumeration
  const invalidCredentialsError = Object.assign(new Error("Invalid email/phone or password"), { statusCode: 401 });

  if (!user || !user.passwordHash) {
    throw invalidCredentialsError;
  }

  // Reject inactive accounts
  if (!user.isActive) {
    throw Object.assign(new Error("Account is inactive"), { statusCode: 401 });
  }

  // Verify password using Argon2
  const isPasswordValid = await argon2.verify(user.passwordHash, input.password);
  if (!isPasswordValid) {
    throw invalidCredentialsError;
  }

  // Generate new session
  const session = await createSessionForUser(user.id);

  // Determine primary or first role
  const primaryRole = user.userRoles[0]?.role.name || "CUSTOMER";

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: primaryRole,
    },
    rawToken: session.rawToken,
    expiresAt: session.expiresAt,
  };
}
