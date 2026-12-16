"use server";                                                    

import { redirect } from "next/navigation";
import { loginInStrapi } from "@/lib/dal/auth";
import { createSession } from "@/lib/session";
import { LoginSchema } from "@/app/(auth)/schema";  // Importa el esquema de validación de login

export type LoginState = { message: string; email?: string };   

export async function login(                                    
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");            
  const result = LoginSchema.safeParse({
    email,
    password: String(formData.get("password") ?? ""),
  });
  if (!result.success) {
    return { message: result.error.issues[0].message, email };
  }

  let token: string | null;                                    
  try {
    token = await loginInStrapi(result.data.email, result.data.password);
  } catch (error) {
    return { message: (error as Error).message, email };
  }
  if (!token) {
    return { message: "Email o contraseña incorrectos.", email };
  }

  await createSession(token);                                   
  redirect("/reservations");
}