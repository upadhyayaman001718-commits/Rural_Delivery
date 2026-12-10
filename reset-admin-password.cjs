
const { PrismaClient } = require("@prisma/client");
const argon2 = require("argon2");
const readline = require("readline");

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function main() {
  const email = "admin@example.com";

  const password = await new Promise((resolve) => {
    rl.question("Enter your new admin password: ", resolve);
  });

  if (password.length < 8) {
    throw new Error("Password must contain at least 8 characters.");
  }

  const user = await prisma.users.findUnique({
    where: { email },
  });

  if (!user) {
    throw new Error("Admin account not found.");
  }

  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
  });

  await prisma.users.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  console.log("Admin password updated successfully.");
}

main()
  .catch((error) => {
    console.error("Password reset failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    rl.close();
    await prisma.$disconnect();
  });
