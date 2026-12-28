import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <>
      <div className="intro"><h1>Sign in to review</h1></div>
      <form method="post" action="/api/admin/login" className="fields">
        <label className="field">
          <span>Password</span>
          <input type="password" name="password" autoComplete="current-password" required />
        </label>
        {error && <p className="error" role="alert">{error === "slow" ? "Too many tries. Wait 15 minutes." : "That password isn't right."}</p>}
        <button>Sign in</button>
      </form>
    </>
  );
}
