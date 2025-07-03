import React, { useEffect } from "react";
import Navigation from "../components/navigation";
import AiShowcasesSection from "../components/ai-showcases-section";

export default function Showcase() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <main className="pt-16">
        <AiShowcasesSection />
      </main>
    </div>
  );
}