import type { Metadata } from "next";
import { ResetForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Nueva contraseña", robots: { index: false } };

export default async function ResetPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <div className="animate-rise">
      <p className="eyebrow text-accent">Recuperar acceso</p>
      <h1 className="display mt-3 text-4xl">Elegí una contraseña nueva</h1>
      <div className="mt-8">
        <ResetForm token={token} />
      </div>
    </div>
  );
}
