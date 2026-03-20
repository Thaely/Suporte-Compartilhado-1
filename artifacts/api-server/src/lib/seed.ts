import { db, usersTable } from "@workspace/db";
import { count } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { logger } from "./logger";

export async function seedAdminUser() {
  try {
    const [{ total }] = await db.select({ total: count() }).from(usersTable);

    if (total === 0) {
      const hashedPassword = await bcrypt.hash("admin2026@", 10);
      await db.insert(usersTable).values({
        name: "admin",
        password: hashedPassword,
        role: "admin",
      });
      logger.info("Usuário admin criado com senha padrão.");
    }
  } catch (err) {
    logger.error(err, "Erro ao criar usuário admin.");
  }
}
