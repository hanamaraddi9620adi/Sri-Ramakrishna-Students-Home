import type { Metadata } from "next";
import { Eyebrow } from "@/components/blocks";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Members' login",
  description: "Login for residents and post-holders of the Home.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <>
      <section className="bg-night text-moon">
        <div className="container-page max-w-4xl py-16 sm:py-20">
          <Eyebrow dark>Members&rsquo; area</Eyebrow>
          <h1 className="mt-5 font-display text-4xl leading-[1.12] text-balance sm:text-5xl">
            Sign in to the Home.
          </h1>
          <p className="mt-4 max-w-prose2 leading-relaxed text-moon/85">
            For residents, post-holders and the committee. Accounts are created
            by the admin — there is no public signup.
          </p>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20">
        <div className="mx-auto max-w-md">
          <LoginForm />
          <p className="field-hint mt-6">
            No account, or forgotten your password? Ask this year&rsquo;s
            Steward or the website admin.
          </p>
        </div>
      </section>
    </>
  );
}
