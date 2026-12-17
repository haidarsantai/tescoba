import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="section py-20">Loading login...</div>}>
      <AuthForm mode="login" />
    </Suspense>
  );
}
