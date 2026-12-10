"use client";
import "./Top.css";
import QuickLinks from "./left-side/QuickLinks";
import {
  Fragment,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import dynamic from "next/dynamic";
import ContactForm from "./left-side/ContactForm";
import { LanguageBtn } from "./LanguageBtn";
import { LanguageContext } from "../context/LanguageContext";
import { ArrowDown } from "lucide-react";
import ProfilePicture from "./right-side/ProfilePicture";

const GameRoom3D = dynamic(() => import("./right-side/GameRoom3D"), {
  ssr: false,
});

const DESKTOP_MEDIA_QUERY = "(min-width: 960px)";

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

const TITLE_CHARS = Array.from("Samuel Nelo");

const SPANISH_DESCRIPTION_SEGMENTS = [
  { text: "AI & Front-End Engineer", bold: true },
  { text: " 💻 apasionado por el ", bold: false },
  { text: "Software", bold: true },
  { text: ", la ", bold: false },
  { text: "Inteligencia Artificial", bold: true },
  { text: " y la ", bold: false },
  { text: "Tecnología", bold: true },
  {
    text: ". Construyo aplicaciones web modernas y exploro el Machine Learning desde sus fundamentos.",
    bold: false,
  },
];

const ENGLISH_DESCRIPTION_SEGMENTS = [
  { text: "AI & Front-End Engineer", bold: true },
  { text: " 💻 with a passion for ", bold: false },
  { text: "Software", bold: true },
  { text: ", ", bold: false },
  { text: "Artificial Intelligence", bold: true },
  { text: ", and ", bold: false },
  { text: "Technology", bold: true },
  {
    text: ". Building modern web applications while diving deep into Machine Learning from first principles.",
    bold: false,
  },
];

function splitCodePoints(segments) {
  return segments.map((seg) => ({
    chars: Array.from(seg.text),
    bold: seg.bold,
  }));
}

function renderTypedSegments(parsedSegments, visibleCount) {
  let remaining = visibleCount;
  return parsedSegments.map((seg, idx) => {
    if (remaining <= 0) {
      return null;
    }
    const sliceLen = Math.min(remaining, seg.chars.length);
    remaining -= sliceLen;
    const text = seg.chars.slice(0, sliceLen).join("");
    return seg.bold ? (
      <strong key={idx}>{text}</strong>
    ) : (
      <Fragment key={idx}>{text}</Fragment>
    );
  });
}

function HeroTypewriter({ language }) {
  const [titleCount, setTitleCount] = useState(0);
  const [descCount, setDescCount] = useState(0);

  const descSegments = useMemo(
    () =>
      splitCodePoints(
        language === "spanish"
          ? SPANISH_DESCRIPTION_SEGMENTS
          : ENGLISH_DESCRIPTION_SEGMENTS,
      ),
    [language],
  );
  const descTotal = descSegments.reduce((sum, s) => sum + s.chars.length, 0);

  useEffect(() => {
    const titleInterval = setInterval(() => {
      setTitleCount((prev) => {
        if (prev >= TITLE_CHARS.length) {
          clearInterval(titleInterval);
          return prev;
        }
        return prev + 1;
      });
    }, 40);

    const descInterval = setInterval(() => {
      setDescCount((prev) => {
        if (prev >= descTotal) {
          clearInterval(descInterval);
          return prev;
        }
        return prev + 1;
      });
    }, 20);

    return () => {
      clearInterval(titleInterval);
      clearInterval(descInterval);
    };
  }, [descTotal]);

  return (
    <>
      <h1 className="h1 bg-gradient-to-lf-(--live-color)-(--live-color2)">
        {TITLE_CHARS.slice(0, titleCount).join("")}
        {titleCount < TITLE_CHARS.length ? "|" : ""}
      </h1>
      <Icons />
      <p className="my-4 relative z-100 my-description text-pretty m-auto text font-jost text-muted-foreground">
        {renderTypedSegments(descSegments, descCount)}
        {descCount < descTotal ? "|" : ""}
      </p>
    </>
  );
}

export const Top = () => {
  const { language } = useContext(LanguageContext);
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  );

  return (
    <>
      <section id="top-section" className="top bg-(--color-background)">
        <div className="top-text font-montserrat">
          <HeroTypewriter key={language} language={language} />
          <LanguageBtn />
          <QuickLinks />
        </div>
        {isDesktop && <GameRoom3D language={language} />}
        <ProfilePicture className="csm:!hidden" />
      </section>
      <div className="arrow-down">
        <ArrowDown size={40} color="white" />
      </div>
    </>
  );
};

function Icons() {
  const { language } = useContext(LanguageContext);
  return (
    <div className="icons">
      <a
        className="icons-link"
        target="_blank"
        rel="noopener noreferrer"
        href="https://github.com/Samuel1390"
        aria-label={
          language === "spanish"
            ? "enlace al github de Samuel Nelo"
            : "link to Samuel Nelo's github"
        }
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          version="1.1"
          data-view-component="true"
          className="octicon octicon-mark-github v-align-middle"
        >
          <path d="M12 1C5.923 1 1 5.923 1 12c0 4.867 3.149 8.979 7.521 10.436.55.096.756-.233.756-.522 0-.262-.013-1.128-.013-2.049-2.764.509-3.479-.674-3.699-1.292-.124-.317-.66-1.293-1.127-1.554-.385-.207-.936-.715-.014-.729.866-.014 1.485.797 1.691 1.128.99 1.663 2.571 1.196 3.204.907.096-.715.385-1.196.701-1.471-2.448-.275-5.005-1.224-5.005-5.432 0-1.196.426-2.186 1.128-2.956-.111-.275-.496-1.402.11-2.915 0 0 .921-.288 3.024 1.128a10.193 10.193 0 0 1 2.75-.371c.936 0 1.871.123 2.75.371 2.104-1.43 3.025-1.128 3.025-1.128.605 1.513.221 2.64.111 2.915.701.77 1.127 1.747 1.127 2.956 0 4.222-2.571 5.157-5.019 5.432.399.344.743 1.004.743 2.035 0 1.471-.014 2.654-.014 3.025 0 .289.206.632.756.522C19.851 20.979 23 16.854 23 12c0-6.077-4.922-11-11-11Z"></path>
        </svg>
      </a>
      <a
        href="https://www.linkedin.com/in/samuel-david-nelo-132632378/"
        className="icons-link"
        rel="noopener noreferrer"
        target="_blank"
        aria-label={
          language === "spanish"
            ? "Enlace al linkedin de Samuel Nelo"
            : "link to Samuel Nelo's linkedin"
        }
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512">
          <path d="M416 32L31.9 32C14.3 32 0 46.5 0 64.3L0 447.7C0 465.5 14.3 480 31.9 480L416 480c17.6 0 32-14.5 32-32.3l0-383.4C448 46.5 433.6 32 416 32zM135.4 416l-66.4 0 0-213.8 66.5 0 0 213.8-.1 0zM102.2 96a38.5 38.5 0 1 1 0 77 38.5 38.5 0 1 1 0-77zM384.3 416l-66.4 0 0-104c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9l0 105.8-66.4 0 0-213.8 63.7 0 0 29.2 .9 0c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9l0 117.2z" />
        </svg>
      </a>
      <a
        href="https://www.instagram.com/samuel_nelo.py/"
        className="icons-link"
        rel="noopener noreferrer"
        target="_blank"
        aria-label={
          language === "spanish"
            ? "Enlace al Instagram de Samuel Nelo"
            : "Link to Samuel Nelo's Instagram"
        }
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" aria-hidden="true">
          <path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" />
        </svg>
      </a>
      <ContactForm />
    </div>
  );
}
