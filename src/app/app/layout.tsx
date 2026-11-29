import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ClauseCraft workspace",
  description:
    "Draft Indian agreements from approved templates on this workspace. Asks before it assumes. Never signs or sends.",
};

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return children;
}
