import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Register",
  description:
    "Create a LifeDrop donor account with your blood group and location to respond to blood donation requests near you.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Join LifeDrop"
      title="Create your donor account"
      description="Tell us your blood group and where you are so people nearby can find you when every minute counts."
    >
      <RegisterForm />
    </AuthShell>
  );
}
