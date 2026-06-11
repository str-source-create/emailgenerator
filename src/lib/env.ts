export function requiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export function isMissingRequiredEnvError(error: unknown, name?: string) {
  if (!(error instanceof Error)) {
    return false;
  }

  const prefix = "Missing required environment variable:";

  if (!error.message.startsWith(prefix)) {
    return false;
  }

  return name ? error.message === `${prefix} ${name}` : true;
}

export function missingEnvMessage(name: string) {
  if (name === "AUTH_SECRET") {
    return "AUTH_SECRET is missing. Add AUTH_SECRET to .env with at least 32 random characters, restart the dev server, and sign in again.";
  }

  return `${name} is missing. Add it to .env, restart the dev server, and try again.`;
}

export function optionalEnv(name: string, fallback = "") {
  return process.env[name] || fallback;
}

export function appUrl() {
  return optionalEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000").replace(
    /\/$/,
    "",
  );
}
