import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { users } from "../drizzle/schema";

/**
 * Cadastra um novo usuário com email (sem OAuth)
 * Gera um openId temporário baseado no email
 */
export async function createEmailUser(data: {
  name: string;
  email: string;
}): Promise<{ success: boolean; message: string; userId?: number }> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Banco de dados não disponível");

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      return {
        success: false,
        message: "Email inválido",
      };
    }

    // Verificar se já existe usuário com este email
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, data.email))
      .limit(1);

    if (existingUser.length > 0) {
      return {
        success: false,
        message: "Já existe um usuário cadastrado com este email",
      };
    }

    // Gerar openId temporário baseado no email
    // Formato: email-{timestamp}-{random}
    const openId = `email-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;

    // Criar usuário
    const result = await db.insert(users).values({
      openId,
      name: data.name,
      email: data.email,
      loginMethod: "email",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    });

    return {
      success: true,
      message: "Usuário cadastrado com sucesso",
      userId: Number(result.insertId),
    };
  } catch (error) {
    console.error("[EmailSignup] Erro ao cadastrar usuário:", error);
    return {
      success: false,
      message: "Erro ao cadastrar usuário. Tente novamente.",
    };
  }
}

/**
 * Busca usuário por email
 */
export async function getUserByEmail(email: string) {
  try {
    const db = await getDb();
    if (!db) return null;
    const result = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[EmailSignup] Erro ao buscar usuário por email:", error);
    return null;
  }
}
