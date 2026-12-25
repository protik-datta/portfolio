import { LoginForm } from "./LoginForm";
import { publicPortfolioOrigin } from "../../paths";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-6 px-5 py-12">
      <a
        href={publicPortfolioOrigin()}
        className="text-sm text-muted-foreground hover:text-primary"
      >
        ← Portfolio
      </a>
      <div className="surface-card space-y-6 p-7 sm:p-9">
        <h1 className="text-2xl font-semibold tracking-tight">
          Portfolio admin
        </h1>
        <LoginForm />
      </div>
    </main>
  );
}
