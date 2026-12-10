import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/static-flows";

export const metadata: Metadata = { title: "Acceso de organización" };

export default function LoginPage() {
  return <AdminLoginForm />;
}
