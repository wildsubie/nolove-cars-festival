import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="contenido" className="min-h-[70svh] pt-24">
        {children}
      </main>
      <Footer />
    </>
  );
}
