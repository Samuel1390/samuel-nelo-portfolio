"use client";
import { GraduationCap, Target, User } from "lucide-react";
import { LanguageContext } from "../context/LanguageContext";
import AchievementsDesktop from "./Achivements";
import { useIntersectionObserver } from "../hooks/useIntersectionObserver";
import { useContext } from "react";
import AIWorkflow from "./AiWorkflow";
import Image from "next/image";

import "./AboutMe.css";
const paragraphs = {
  EsAboutMe:
    "Soy un AI & Front-End Engineer enfocado en construir productos digitales donde la ingeniería de interfaces se encuentra con la inteligencia artificial. Tras consolidar una base sólida en desarrollo web moderno, mi curiosidad por entender cómo funcionan los sistemas complejos desde adentro me llevó al Machine Learning: no me conformo con conectar APIs, sino que estudio la matemática, la arquitectura y el código que hacen posible a los modelos.",
  EnAboutMe:
    "I'm an AI & Front-End Engineer focused on building digital products where modern interface engineering meets artificial intelligence. After building a strong foundation in web development, my curiosity to understand complex systems from the inside out led me into Machine Learning—I don't just wire up APIs; I study the math, architectures, and code that power the models.",
  EsFormation:
    "Combino mi formación universitaria en la Universidad de Carabobo en Ciencias de la Computación con un aprendizaje autodidacta riguroso basado en documentación oficial y papers. Mi stack abarca tecnologías orientadas al frontend y al aprendizaje automático.",
  EnFormation:
    "I combine my university studies in Computer Science at the University of Carabobo with rigorous self-learning based on official documentation and research papers. My stack spans technologies focused on front-end development and machine learning.",
  EsObjectives:
    "Busco integrarme a equipos donde pueda aportar valor inmediato creando interfaces rápidas, mantenibles y orientadas al usuario, mientras contribuyo e impulso soluciones de IA aplicada. Mi meta es unir lo mejor del desarrollo de producto web con la ingeniería de Machine Learning para construir software útil, escalable y técnicamente sólido.",
  EnObjectives:
    "I'm looking to join teams where I can deliver immediate value building fast, maintainable, user-centric interfaces while contributing to applied AI solutions. My goal is to bridge web product engineering and Machine Learning to build useful, scalable, and technically sound software.",
};

export function AboutMe() {
  const [refContainer, containerIsVisible] = useIntersectionObserver({
    threshold: 0.05,
  });
  const [refTitle, titleIsVisible] = useIntersectionObserver({
    threshold: 0.05,
  });
  const { language } = useContext(LanguageContext);
  return (
    <section>
      <h2
        ref={refTitle}
        className={`text-gradient text-center my-10 text-5xl font-lato
          text-neutral-100 transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${titleIsVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3"}`}
      >
        {language === "spanish" ? "Acerca de mí" : "About me"}
      </h2>
      <article
        ref={refContainer}
        id="about-me-section"
        className={`w-full max-w-4xl mx-auto px-5 flex justify-center transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${containerIsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
      >
        <div className="about-section w-full rounded-lg border border-solid border-neutral-400 flex font-lato bg-radial from-black to-gray-900 shadow-neutral-900/60 shadow-md overflow-hidden h-full">
          <section className="about-me-section">
            <div className="about-text-container flex-1 p-8 sm:p-10 text-center">
              <div className="icon-div">
                <h2 className="subtitle">
                  {language === "spanish" ? "Acerca de mí" : "About Me"}
                </h2>
                <User size={28} />
              </div>
              <p className="text">
                {language === "spanish"
                  ? paragraphs.EsAboutMe
                  : paragraphs.EnAboutMe}
              </p>
              <div className="icon-div">
                <h2 className="subtitle">
                  {language === "spanish" ? "Formación" : "Formation"}
                </h2>
                <GraduationCap size={28} />
              </div>
              <p className="text">
                {language === "spanish"
                  ? paragraphs.EsFormation
                  : paragraphs.EnFormation}
              </p>
              <div className="icon-div">
                <h2 className="subtitle">
                  {language === "spanish" ? "Objetivos" : "Objectives"}
                </h2>
                <Target size={28} />
              </div>
              <p className="text">
                {language === "spanish"
                  ? paragraphs.EsObjectives
                  : paragraphs.EnObjectives}
              </p>
            </div>
            <div className="about-imgs-container">
              <div className="about-img"></div>
              <Image
                loading="lazy"
                src="/sam-nelo.jpeg"
                alt="imagen de Samuel Nelo"
                width={400}
                height={400}
                className="about-me-img hidden sm:block object-cover overflow-hidden"
              />
            </div>
          </section>
        </div>
      </article>
      {/* Seccion de flujo de trabajo con ia */}
      <AIWorkflow language={language} />

      {/* Seccion de logros con el teclado mecanico en 3d a la izquierda */}
      <AchievementsDesktop language={language} />
      {/* Boton  para subir al hero(top-section)*/}
      <section className="btn-container">
        <a href="#top-section" className="btn font-jost relative -top-20">
          {language === "spanish"
            ? "Ir a la sección principal"
            : "Go to the main section"}
        </a>
      </section>
    </section>
  );
}
