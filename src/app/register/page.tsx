import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="section py-20">Loading registration...</div>}>
      <AuthForm mode="register" />
    </Suspense>
  );
}
