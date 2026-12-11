"use client";
import "./Skills.css";
import SoftSkills from "./SoftSkills";
import EnglishLevel from "./EnglishLevel";
import { useIntersectionObserver } from "../hooks/useIntersectionObserver";

import { LanguageContext } from "../context/LanguageContext";
import { useContext } from "react";
import TechSkillsSphere from "./TechSkillsSphere";

export function Skills() {
  const { language } = useContext(LanguageContext);
  const [ref, isVisible] = useIntersectionObserver({ threshold: 0.05 });
  return (
    <section id="skills-section" className="skills-section font-lato my-10">
      <h2
        ref={ref}
        className={`text-gradient text-5xl text-center my-15 text-neutral-100 transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3"}`}
      >
        {language === "spanish" ? "Habilidades" : "Skills"}
      </h2>
      <div className="w-full max-w-4xl mx-auto px-5 grid gap-6 grid-cols-1 md:grid-cols-2">
        <EnglishLevel language={language} />
        <SoftSkills />
        <TechSkillsSphere language={language} />
      </div>
    </section>
  );
}
