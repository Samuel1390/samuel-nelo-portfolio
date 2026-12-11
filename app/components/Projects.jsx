"use client";
import {
  IconContainer,
  HtmlSvg,
  JsSvg,
  CssSvg,
  ReactSvg,
  TailwindSvg,
  TypescriptSvg,
  NextSvg,
  PythonSvg,
  PyTorchSvg,
  TransformersSvg,
  ReactNativeSvg,
  ExpoSvg,
  SqliteSvg,
} from "./Icons";
import Image from "next/image";
import { Box } from "lucide-react";
import { useContext } from "react";
import { LanguageContext } from "./context/LanguageContext";
import { useIntersectionObserver } from "./hooks/useIntersectionObserver";

const ICONS = {
  html: <HtmlSvg />,
  css: <CssSvg />,
  javascript: <JsSvg />,
  react: <ReactSvg />,
  tailwind: <TailwindSvg />,
  typescript: <TypescriptSvg fillColor="#0f172a" />,
  nextjs: <NextSvg />,
  python: <PythonSvg />,
  pytorch: <PyTorchSvg />,
  transformers: <TransformersSvg />,
  "react-native": <ReactNativeSvg />,
  expo: <ExpoSvg />,
  sqlite: <SqliteSvg />,
};
function getTagStyles(color) {
  return {
    color: color,
    backgroundColor: "#01010299",
    borderColor: color,
  };
}

function ProjectCard({ project, language, index }) {
  const [refCard, cardIsVisible] = useIntersectionObserver({ threshold: 0.05 });
  const {
    title,
    image,
    projectDescription,
    projectDescriptionEn,
    typeDescription,
    typeDescriptionEn,
    pageLink,
    codeSource,
    technologies,
    tags,
  } = project;
  const tagsDefined = language === "spanish" ? tags.tagsEs : tags.tagsEn;

  return (
    <div
      ref={refCard}
      className={`project flex flex-col bg-radial from-black to-gray-900 shadow-neutral-900/60 shadow-md backdrop-blur-sm border border-neutral-400 rounded-lg overflow-hidden gap-2 text-neutral-100 transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${index % 2 === 1 ? "md:delay-100" : ""} ${cardIsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
    >
      <div className="projects-picture relative min-h-50 w-full h-40 overflow-hidden">
        <Image
          src={image}
          alt={
            language === "spanish"
              ? `Imagen de la página de ${title}: ${projectDescription}`
              : `Image of ${title} page: ${projectDescriptionEn}`
          }
          fill
          sizes="(max-width: 768px) 100vw, 400px"
          className="project-img object-cover"
        />
      </div>
      <div className="flex justify-between p-4 h-full ">
        <div className="project-text w-full">
          <div>
            <a
              href={pageLink}
              rel="noopener noreferrer"
              target="_blank"
              className="hover:text-sky-300 my-4 text-sky-400 underline text-3xl font-semibold"
            >
              {title}
            </a>
            <div className="flex gap-2 flex-wrap py-1">
              {tagsDefined.map((tag) => {
                return (
                  <h3
                    key={title + tag.name}
                    style={getTagStyles(tag.color)}
                    className={"w-fit text-center border rounded-full px-1"}
                  >
                    {tag.name}
                  </h3>
                );
              })}
            </div>
            <p className="text-neutral-200 pt-4">
              {(language === "spanish"
                ? projectDescription
                : projectDescriptionEn
              )
                .split("@samuel_nelo.py")
                .map((part, idx, arr) => (
                  <span key={idx}>
                    {part}
                    {idx < arr.length - 1 && (
                      <a
                        href="https://www.instagram.com/samuel_nelo.py/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sky-400 font-semibold underline hover:text-sky-300"
                      >
                        @samuel_nelo.py
                      </a>
                    )}
                  </span>
                ))}
            </p>
            <p className="text-[.9rem] my-4 text-neutral-400">
              {language === "spanish" ? typeDescription : typeDescriptionEn}
            </p>
          </div>
          <div>
            <div className="gap-4 flex items-center justify-center">
              <h2 className="text-2xl font-bold text-neutral-100">
                {language === "spanish" ? "Tecnologías" : "Technologies"}
              </h2>
              <Box className="text-neutral-100" size={20} />
            </div>
            <div className="skills-container">
              {technologies.map((tech, i) => {
                return (
                  <IconContainer
                    key={tech + i.toString()}
                    projectIcon={true}
                    name={tech}
                  >
                    {ICONS[tech !== "next.js" ? tech : "nextjs"]}
                  </IconContainer>
                );
              })}
            </div>
            <div className="flex items-center flex-col text-center p-2.5 gap-2">
              <span className="bg-emerald-500/20 px-2 w-full self-end py-2 rounded-sm text-neutral-100 border-emerald-400 border-l-4">
                {language === "spanish" ? "Ir al " : "go to the "}
                <a
                  className="ml-1 text-emerald-300 hover:text-emerald-200 underline font-bold"
                  href={codeSource}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {language === "spanish" ? "repositorio" : "repository"}
                </a>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Projects({ projects }) {
  const languageContext = useContext(LanguageContext);
  const [refTitle, titleIsVisible] = useIntersectionObserver({ threshold: 0.05 });
  const { language } = languageContext;

  return (
    <section
      id="projects-section"
      className="projects-section flex items-center flex-col"
    >
      <h2
        ref={refTitle}
        className={` text-gradient h-15 my-3 text-5xl text-neutral-100 transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${titleIsVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3"}`}
      >
        {language === "spanish" ? "Proyectos" : "Projects"}
      </h2>
      <div className="w-full max-w-4xl mx-auto px-5 py-4 grid grid-cols-1 md:grid-cols-2 gap-7">
        {projects.map((project, index) => (
          <ProjectCard
            key={project.title + project.pageLink}
            project={project}
            language={language}
            index={index}
          />
        ))}
      </div>
    </section>
  );
}
