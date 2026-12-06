import { LoginForm } from "./login-form";

export default function SigninPage() {
  return (
    <div className="container mx-auto py-6">
      <h1 className="text-3xl font-bold">Iniciar sesión</h1>
      <LoginForm />
    </div>
  );
}