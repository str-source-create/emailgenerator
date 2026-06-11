import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";
import { requiredEnv } from "@/lib/env";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createPrismaClient() {
  const adapter = new PrismaPg({
    connectionString: requiredEnv("DATABASE_URL"),
  });

  return new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["error", "warn"]
        : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

const connectionErrorCodes = new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "ENOTFOUND",
  "ETIMEDOUT",
  "EAI_AGAIN",
  "P1001",
]);
const schemaErrorCodes = new Set(["P2021", "P2022"]);

export function isDatabaseSetupError(error: unknown) {
  const code = getErrorCode(error);
  const message = error instanceof Error ? error.message : "";

  return (
    connectionErrorCodes.has(code) ||
    schemaErrorCodes.has(code) ||
    message.includes("Can't reach database server") ||
    message.includes("does not exist in the current database")
  );
}

export function databaseSetupMessage(error: unknown) {
  const code = getErrorCode(error);
  const target = getDatabaseTarget();

  if (connectionErrorCodes.has(code)) {
    return `Database is not reachable at ${target}. Start Postgres or update DATABASE_URL, then run npm run db:migrate and npm run db:seed.`;
  }

  if (schemaErrorCodes.has(code)) {
    return `Database is reachable at ${target}, but the schema is not ready. Run npm run db:migrate and npm run db:seed.`;
  }

  return `Database setup is incomplete for ${target}. Check DATABASE_URL, then run npm run db:migrate and npm run db:seed.`;
}

function getErrorCode(error: unknown) {
  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }

  return "";
}

function getDatabaseTarget() {
  const url = process.env.DATABASE_URL;

  if (!url) {
    return "DATABASE_URL";
  }

  try {
    const parsed = new URL(url);
    return `${parsed.hostname}${parsed.port ? `:${parsed.port}` : ""}${parsed.pathname}`;
  } catch {
    return "DATABASE_URL";
  }
}
