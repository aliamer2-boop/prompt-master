// Asks for a password, prints the hash to put in ADMIN_PASSWORD_HASH,
// plus a fresh random SESSION_SECRET. The password itself is never saved.
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import readline from "node:readline";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.stdoutMuted = false;
rl.question("Type the password you want to use: ", async (pw) => {
  rl.close();
  if (!pw || pw.length < 10) {
    console.log("\nUse at least 10 characters.");
    process.exit(1);
  }
  // Stored as base64 because bcrypt hashes contain "$", which .env files try to expand.
  const hash = Buffer.from(await bcrypt.hash(pw, 12)).toString("base64");
  console.log("\nADMIN_PASSWORD_HASH=" + hash);
  console.log("SESSION_SECRET=" + crypto.randomBytes(32).toString("hex"));
  console.log("\nCopy both lines into .env.local (and into Netlify when you deploy).");
});
