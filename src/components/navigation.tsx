import React, { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Menu, X } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [location] = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    // If we're not on the home page, navigate to home first
    if (location !== "/") {
      if (sectionId === "home") {
        window.location.href = "/";
      } else {
        window.location.href = `/#${sectionId}`;
      }
      setIsOpen(false);
      return;
    }
    
    // Special handling for home - scroll to top
    if (sectionId === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setIsOpen(false);
      return;
    }
    
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setIsOpen(false);
    }
  };

  const navItems: Array<
    | { label: string; path: string; type: "route" }
    | { label: string; id: string; type: "scroll" }
  > = [
    { label: "Home", id: "home", type: "scroll" },
    { label: "Showcase", path: "/showcase", type: "route" },
    { label: "Journey", id: "timeline", type: "scroll" },
    { label: "Skills", id: "skills", type: "scroll" },
    { label: "Ask Me", id: "ai-chat", type: "scroll" },
    { label: "Live Avatar", id: "live-avatar", type: "scroll" },
    { label: "LinkedIn", id: "linkedin", type: "scroll" },
    { label: "Contact", id: "contact", type: "scroll" }
  ];

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      scrolled ? "bg-white/90 backdrop-blur-md border-b border-gray-200" : "bg-transparent"
    }`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link
            href="/"
            className="font-serif font-semibold text-xl text-gray-800 hover:text-blue-600 transition-colors"
          >
            Sameer Chopra
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8">
            {navItems.map((item, index) => (
              item.type === "route" ? (
                <Link
                  key={`nav-${index}`}
                  href={item.path}
                  className={`transition-colors font-medium ${
                    location === item.path 
                      ? "text-blue-600" 
                      : "text-gray-800 hover:text-blue-600"
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  {item.label}
                </Link>
              ) : (
                <button
                  key={`nav-${index}`}
                  onClick={() => scrollToSection(item.id)}
                  className="text-gray-800 hover:text-blue-600 transition-colors font-medium"
                >
                  {item.label}
                </button>
              )
            ))}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden bg-white border-t border-gray-200">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navItems.map((item, index) => (
                item.type === "route" ? (
                  <Link
                    key={`mobile-nav-${index}`}
                    href={item.path}
                    className={`block w-full text-left px-3 py-2 rounded-md transition-colors ${
                      location === item.path 
                        ? "text-blue-600 bg-blue-50" 
                        : "text-gray-800 hover:text-blue-600 hover:bg-gray-50"
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <button
                    key={`mobile-nav-${index}`}
                    onClick={() => scrollToSection(item.id)}
                    className="block w-full text-left px-3 py-2 text-gray-800 hover:text-blue-600 hover:bg-gray-50 rounded-md transition-colors"
                  >
                    {item.label}
                  </button>
                )
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
