import { Faq, Gallery, Lineup, Location, Sponsors } from "@/components/home-sections";
import { ApplicationForm } from "@/components/application-form";
import { ContactForm } from "@/components/contact-form";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Audience, TeamNote } from "@/components/paths";
import { StickyCta } from "@/components/sticky-cta";
import { Premios } from "@/components/premios";
import { Parrilla } from "@/components/parrilla";
import { Tickets } from "@/components/tickets";
import { ExplainerHome } from "@/components/explainer-cards";
import { VenuePlan } from "@/components/venue-map-loader";

export default function HomePage() {
  return (
    <>
      <Header />
      <main id="contenido">
        <Hero />
        <ExplainerHome />
        <Audience />
        <TeamNote />
        <Premios />
        <Parrilla />
        <Lineup />
        <ApplicationForm />
        <Tickets mode="demo" />
        <VenuePlan />
        <Location />
        <Gallery />
        <Sponsors />
        <Faq />
        <ContactForm />
      </main>
      <Footer />
      <StickyCta />
    </>
  );
}
