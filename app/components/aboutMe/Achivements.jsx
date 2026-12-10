"use client";
import React, { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIntersectionObserver } from "../hooks/useIntersectionObserver";

const AchievementsCanvas = dynamic(() => import("./AchievementsCanvas"), {
  ssr: false,
});

const DESKTOP_MEDIA_QUERY = "(min-width: 890px)";

function subscribeDesktop(callback) {
  const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getDesktopSnapshot() {
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
}

function getDesktopServerSnapshot() {
  return false;
}
const TEXTS = {
  spanish: {
    title: "Logros",
    segment: (
      <>
        Creé un chat de IA llamado{" "}
        <a
          href="https://segment-mk.vercel.app"
          className="pointer-events-auto text-sky-400 font-bold hover:underline"
        >
          Segment
        </a>{" "}
        basado en otros modelos de lenguaje como GPT, Gemini, Llama y otros más,
        y le di instrucciones específicas. ¿El reto?, hacer que todos estos
        modelos fuesen compatibles entre sí. Para esto hallé una solución
        creativa e inteligente: crear un objeto con un formato de chat genérico.
        Este se encargaría de orquestar la comunicación entre los modelos; de
        esta forma, el usuario podía estar conversando con Gemini y luego
        cambiar a GPT sin ningún problema, ya que el historial de conversación
        se guardaba en el objeto genérico. Fue como una especie de mini-SDK para
        modelos de IA.
      </>
    ),
    kyle: (
      <>
        Mi curiosidad por saber cómo funcionaba la inteligencia artificial por
        dentro y mi adicción a la alta complejidad me llevaron a estudiar
        Machine Learning e intentar crear mi propio LLM. Después de haber
        visitado documentaciones, ver cómo se crea una red neuronal, hacer
        diagramas y procesos matemáticos en papel y haber leído una gran
        variedad de papers, diseñé una arquitectura, la programé y la entrené:
        es una IA de autocompletado al estilo GPT-2, y el proceso desde el día
        uno está documentado en el{" "}
        <a
          href="https://github.com/Samuel1390/kyle_gpt2like_transformer"
          target="_blank"
          rel="noopener noreferrer"
          className="pointer-events-auto text-sky-400 font-bold hover:underline"
        >
          repositorio
        </a>{" "}
        y en mi Instagram{" "}
        <a
          href="https://www.instagram.com/samuel_nelo.py/"
          target="_blank"
          rel="noopener noreferrer"
          className="pointer-events-auto text-sky-400 font-bold hover:underline"
        >
          @samuel_nelo.py
        </a>
        .
      </>
    ),
  },
  english: {
    title: "Achievements",
    segment: (
      <>
        I built an AI chat platform called{" "}
        <a
          href="https://segment-mk.vercel.app"
          className="pointer-events-auto text-sky-400 font-bold hover:underline"
        >
          Segment
        </a>{" "}
        powered by large language models like GPT, Gemini, and Llama, customized
        with specific instructions. The challenge? Making all these different
        models compatible with each other. To solve this, I developed a creative
        architecture: a generic chat object format that orchestrates
        communication across APIs. This allows users to seamlessly switch from a
        conversation with Gemini to GPT mid-session, preserving the entire
        history within the generic State. It essentially functions as a
        lightweight custom SDK for AI models.
      </>
    ),
    kyle: (
      <>
        My curiosity to understand how artificial intelligence works under the
        hood and my passion for high-complexity challenges led me to study
        Machine Learning and build my own LLM. After diving into documentation,
        learning how neural networks are built, working through diagrams and
        math on paper, and reading a wide variety of research papers, I
        designed an architecture, coded it, and trained a GPT-2-style
        autocomplete AI. The entire journey from day one is documented in the{" "}
        <a
          href="https://github.com/Samuel1390/kyle_gpt2like_transformer"
          target="_blank"
          rel="noopener noreferrer"
          className="pointer-events-auto text-sky-400 font-bold hover:underline"
        >
          repository
        </a>{" "}
        and on my Instagram{" "}
        <a
          href="https://www.instagram.com/samuel_nelo.py/"
          target="_blank"
          rel="noopener noreferrer"
          className="pointer-events-auto text-sky-400 font-bold hover:underline"
        >
          @samuel_nelo.py
        </a>
        .
      </>
    ),
  },
};

const Achievements = ({ language, className = "", ...props }) => {
  return (
    <div
      className={cn(
        "text-pretty text-white border-l border-white sm:px-4 py-3 px-2 text-sm text-start",
        className,
      )}
      {...props}
    >
      <h3 className="ml-3 text-3xl font-bold mt-0">
        {language === "spanish" ? "Logros" : "Achievements"}
        <Trophy className="ml-2 inline" />
      </h3>
      <article>
        <p className="px-3 mt-3">
          {language === "spanish"
            ? TEXTS.spanish.segment
            : TEXTS.english.segment}
        </p>
        <p className="px-3 mt-3">
          {language === "spanish" ? TEXTS.spanish.kyle : TEXTS.english.kyle}
        </p>
      </article>
    </div>
  );
};
const AchievementsDesktop = ({ language }) => {
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  );
  const [refAchievements, refAchievementsIsVisible] = useIntersectionObserver({
    threshold: 0,
  });
  const [canvasActive, setCanvasActive] = React.useState(false);
  return (
    <section
      ref={refAchievements}
      className="w-full max-w-4xl mx-auto px-5 mt-8 relative overflow-hidden"
    >
      {isDesktop && refAchievementsIsVisible ? (
        <div className="relative w-full h-[380px] lg:h-[400px]">
          <AchievementsCanvas
            onClick={() => setCanvasActive(true)}
            onPointerLeave={async () =>
              setTimeout(() => {
                setCanvasActive(false);
              }, 1000)
            }
          />
          <div className="absolute z-50 right-0 max-w-[52%] text-white pointer-events-none top-4">
            <Achievements
              language={language}
              className={
                canvasActive ? "pointer-events-auto" : "pointer-events-none"
              }
            />
          </div>
        </div>
      ) : (
        <div className="w-full flex items-center justify-center">
          <Achievements language={language} className="pr-3 mx-2 max-w-lg" />
        </div>
      )}
    </section>
  );
};

export default AchievementsDesktop;
