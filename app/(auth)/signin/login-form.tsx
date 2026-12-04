"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { login, type LoginState } from "./actions";

const initialState: LoginState = { message: "" };

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Label htmlFor="email">Email</Label>
      <Input
        type="email"
        name="email"
        id="email"
        defaultValue={state.email}
        required
        autoComplete="email"
      />
      <Label htmlFor="password">Contraseña</Label>
      <Input 
        type="password" 
        name="password" 
        id="password" 
        required 
        autoComplete="current-password"
      />

        {state.message && (
            <p aria-live="polite" className="text-red-500">
              {state.message}
            </p>
          )}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Iniciando sesión..." : "Iniciar sesión"}
      </Button>

    </form>
  );
}
