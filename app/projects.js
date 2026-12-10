const projects = [
  {
    title: "Kyle",
    image: "/projects-imgs/kyle.webp",
    projectDescription:
      "Modelo de lenguaje autorregresivo en español de ~209M de parámetros construido desde cero en PyTorch con arquitectura estilo GPT-2 modernizada (SwiGLU, Pre-LayerNorm y FlashAttention), especializado en psicología humana sobre 200M de tokens. Proceso documentado en mi Instagram @samuel_nelo.py.",
    projectDescriptionEn:
      "Spanish autoregressive language model (~209M parameters) built from scratch in PyTorch using a modernized GPT-2 architecture (SwiGLU, Pre-LayerNorm, and FlashAttention), specialized in human psychology over 200M tokens. Process documented on my Instagram @samuel_nelo.py.",
    typeDescription:
      "LLM de autocompletado creado y entrenado desde cero sin APIs externas.",
    typeDescriptionEn:
      "Autocomplete LLM built and trained from scratch without external APIs.",
    pageLink: "https://github.com/Samuel1390/kyle_gpt2like_transformer",
    codeSource: "https://github.com/Samuel1390/kyle_gpt2like_transformer",
    technologies: ["python", "pytorch", "transformers"],
    tags: {
      tagsEn: [
        { name: "Most recent project", color: "#ffeb33" },
        { name: "AI from scratch", color: "#60a5fa" },
      ],
      tagsEs: [
        { name: "Proyecto más reciente", color: "#ffeb33" },
        { name: "IA desde cero", color: "#60a5fa" },
      ],
    },
  },
  {
    title: "Snow animations",
    image: "/projects-imgs/snow-animations-og.png",
    projectDescription:
      "Animaciones de CSS listas para usar, dale vida a tu aplicación con estas animaciones, copia-pega y disfruta.",
    projectDescriptionEn:
      "Ready-to-use CSS animations to bring life to your application. Copy-paste and enjoy.",
    typeDescription:
      "Proyecto de animaciones de CSS abierto a colaboraciones de la comunidad hecho en Next.js + TypeScript.",
    typeDescriptionEn:
      "Project of CSS animations open to community collaborations made in Next.js + TypeScript.",
    pageLink: "https://snow-animations.vercel.app",
    codeSource: "https://github.com/Samuel1390/snow-animations",
    technologies: ["html", "css", "typescript", "react", "tailwind", "next.js"],
    tags: {
      tagsEn: [
        { name: "App open to contributions", color: "#99ffaa" },
        { name: "Favorite project", color: "#ffff22" },
      ],
      tagsEs: [
        { name: "Aplicación abierta a contribuciones", color: "#99ffaa" },
        { name: "Proyecto favorito", color: "#ffff22" },
      ],
    },
  },
  {
    title: "Snow Beats",
    image: "/projects-imgs/snow-beats.png",
    projectDescription:
      "Aplicación de reproducción de música y multimedia local con tema oscuro, gestión de biblioteca, base de datos local y reproducción en segundo plano.",
    projectDescriptionEn:
      "Local music and multimedia player app with dark UI, media library management, local database storage, and background playback.",
    typeDescription:
      "App móvil y web de reproducción de audio construida con React Native, Expo y TypeScript.",
    typeDescriptionEn:
      "Mobile and web audio player app built with React Native, Expo, and TypeScript.",
    pageLink: "https://snow-beats.vercel.app/",
    codeSource: "https://github.com/Samuel1390/snow-beats",
    technologies: ["typescript", "react", "react-native", "expo", "sqlite"],
    tags: {
      tagsEn: [{ name: "Mobile app", color: "#c084fc" }],
      tagsEs: [{ name: "Aplicación móvil", color: "#c084fc" }],
    },
  },
  {
    title: "Segment",
    image: "/projects-imgs/segment-logo.jpg",
    projectDescription:
      "Segment es un asistente de IA especializado en enseñar ciencias de la educación superior tales como computación, matemáticas, física, biología, ingeniería y química",
    projectDescriptionEn:
      "Segment is an AI assistant specialized in teaching higher education sciences such as computing, mathematics, physics, biology, engineering and chemistry",
    typeDescription:
      "Asistente de IA que conecta distintos modelos de lenguaje.",
    typeDescriptionEn: "AI assistant that connects different language models.",
    pageLink: "https://segment-ai-pi.vercel.app",
    codeSource: "https://github.com/Samuel1390/segment-ai",
    technologies: ["html", "css", "typescript", "react", "tailwind", "next.js"],
    tags: {
      tagsEn: [
        { name: "Most recent app", color: "#ffeb33" },
        { name: "App with AI integration", color: "#60a5fa" },
      ],
      tagsEs: [
        { name: "Página más reciente", color: "#ffeb33" },
        { name: "Aplicación con IA integrada", color: "#60a5fa" },
      ],
    },
  },
];
export default projects;
