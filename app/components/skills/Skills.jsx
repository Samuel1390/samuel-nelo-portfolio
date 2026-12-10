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
  const [ref, isVisible] = useIntersectionObserver();
  return (
    <section id="skills-section" className="skills-section font-lato my-10">
      <h2
        ref={ref}
        className={`text-gradient text-5xl text-center my-15 text-neutral-100 ${isVisible ? "animate-fade-in-down" : "opacity-0"}`}
      >
        {language === "spanish" ? "Habilidades" : "Skills"}
      </h2>
      <div className="grid gap-6 max-w-[800px] grid-cols-1 md:grid-cols-2 mx-auto w-[calc(100vw-2rem)] sm:w-full">
        <EnglishLevel language={language} />
        <SoftSkills />
        <TechSkillsSphere language={language} />
      </div>
    </section>
  );
}
