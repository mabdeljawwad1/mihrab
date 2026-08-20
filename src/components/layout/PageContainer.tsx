import type { PropsWithChildren } from "react";

export default function PageContainer({ children }: PropsWithChildren) {
  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">{children}</main>
  );
}
