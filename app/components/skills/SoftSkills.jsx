"use client";
import React from "react";
import { useContext } from "react";
import { LanguageContext } from "../context/LanguageContext";
import { Mic, Bug, Languages, Lightbulb, Sigma } from "lucide-react";
import { useIntersectionObserver } from "../hooks/useIntersectionObserver";
import Card from "./Card";

const SoftSkills = () => {
  const [ref, isVisible] = useIntersectionObserver({ threshold: 0.05 });

  const { language } = useContext(LanguageContext);
  return (
    <Card
      ref={ref}
      className={`skill h-full flex flex-col justify-between transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
    >
      <h2 className="text-xl font-bold py-2">
        {language === "spanish"
          ? "Todas las habilidades blandas"
          : "All Soft skills"}
      </h2>
      <div className="skills-container">
        <div className="skills-container">
          <div className="icon-container soft-skill">
            <Mic size={26} />
            <h3>
              {language === "spanish"
                ? "Oratoria y comunicación efectiva"
                : "Public speaking and effective communication"}
            </h3>
          </div>
          <div className="icon-container soft-skill ">
            <Languages size={26} />
            <h3>
              {language === "spanish"
                ? "Inglés (intermedio)"
                : "English (intermediate)"}
            </h3>
          </div>
          <div className="icon-container soft-skill">
            <Bug size={26} />
            <h3>
              {language === "spanish"
                ? "resolución de problemas"
                : "problem solving"}
            </h3>
          </div>
          <div className="icon-container soft-skill">
            <Lightbulb size={26} />
            <h3>
              {language === "spanish"
                ? "Creatividad e innovación"
                : "Creativity and innovation"}
            </h3>
          </div>
          <div className="icon-container soft-skill">
            <Sigma size={26} />
            <h3>
              {language === "spanish" ? "Matemáticas" : "Mathematics"}
            </h3>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default SoftSkills;
