import React from "react";
import Navigation from "../components/navigation";
import AiShowcasesSection from "../components/ai-showcases-section";

export default function Showcase() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <main className="pt-16">
        <AiShowcasesSection />
      </main>
    </div>
  );
}