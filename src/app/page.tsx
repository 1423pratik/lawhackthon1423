import { readFileSync } from "fs";
import type { Metadata } from "next";
import { join } from "path";
import Script from "next/script";

export const metadata: Metadata = {
  title: "ClauseCraft · The contract drafting agent that keeps lawyers in control",
  description:
    "Drafts assembled on this workspace from approved Indian templates. The model is not the source of clauses. Never signs or sends.",
};

function landingBody(): string {
  const html = readFileSync(join(process.cwd(), "public/landing/index.html"), "utf8");
  const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? "";
  return body.replace(/<script[\s\S]*?<\/script>/gi, "");
}

export default function LandingPage() {
  return (
    <>
      <link rel="stylesheet" href="/landing/styles.css" />
      <div className="cc-landing" dangerouslySetInnerHTML={{ __html: landingBody() }} />
      <Script src="/landing/app.js" strategy="afterInteractive" />
    </>
  );
}
