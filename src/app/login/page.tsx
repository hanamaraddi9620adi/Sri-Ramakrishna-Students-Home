import type { Metadata } from "next";
import { Eyebrow } from "@/components/blocks";
import { AccessRequestForm } from "@/components/access-request-form";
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
            For residents, old boarders, post-holders and the committee. There
            is no public signup — request access below and the Steward will
            review it.
          </p>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20">
        <div className="mx-auto max-w-md">
          <LoginForm />
          <p className="field-hint mt-6">
            Forgotten your password? Ask this year&rsquo;s Steward or the
            website admin.
          </p>
        </div>

        <div className="mx-auto mt-16 max-w-2xl border-t border-line pt-12">
          <Eyebrow>No account yet?</Eyebrow>
          <h2 className="mt-4 font-display text-2xl text-ink">
            Request access to the members&rsquo; area.
          </h2>
          <p className="mt-3 leading-relaxed text-ink-soft">
            For present residents, old boarders and committee members. The
            Steward or the Collector reviews every request — if approved, your
            login invitation arrives by email.
          </p>
          <div className="mt-6">
            <AccessRequestForm />
          </div>
        </div>
      </section>
    </>
  );
}
