"use server";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const getHtml = (email, message, language) => {
  const safeEmail = escapeHtml(email);
  const safeLanguage = escapeHtml(language);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");

  return `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px;">
          <h2 style="color: #333;">Nuevo mensaje desde tu Portfolio</h2>
          <p><strong> Email:</strong> ${safeEmail}</p>
          <p><strong> El mensaje fue enviado desde el idioma:</strong> ${safeLanguage}</p>
          <p><strong> Mensaje:</strong></p>
          <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 10px 0;">
            ${safeMessage}
          </div>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">
            Enviado el: ${escapeHtml(new Date().toLocaleString("es-ES"))}
          </p>
        </div>
      `;
};

export default async function sendEmail(
  email,
  message,
  language,
  honeypot = "",
) {
  const isSpanish = language === "spanish";

  if (typeof honeypot !== "string" || honeypot.trim().length > 0) {
    return {
      status: 400,
      message: isSpanish ? "Solicitud inválida." : "Invalid request.",
    };
  }

  if (language !== "spanish" && language !== "english") {
    return {
      status: 400,
      message: "Invalid form input.",
    };
  }

  if (typeof email !== "string" || /[\r\n]/.test(email)) {
    return {
      status: 400,
      message: isSpanish
        ? "Datos de formulario inválidos."
        : "Invalid form input.",
    };
  }

  const trimmedEmail = email.trim();
  if (
    trimmedEmail.length < 3 ||
    trimmedEmail.length > 254 ||
    !EMAIL_REGEX.test(trimmedEmail)
  ) {
    return {
      status: 400,
      message: isSpanish
        ? "Datos de formulario inválidos."
        : "Invalid form input.",
    };
  }

  if (typeof message !== "string") {
    return {
      status: 400,
      message: isSpanish
        ? "Datos de formulario inválidos."
        : "Invalid form input.",
    };
  }

  const trimmedMessage = message.trim();
  if (trimmedMessage.length < 1 || trimmedMessage.length > 5000) {
    return {
      status: 400,
      message: isSpanish
        ? "Datos de formulario inválidos."
        : "Invalid form input.",
    };
  }

  const endpoint = process.env.FORMSPREE_ENDPOINT;
  let parsedEndpoint = null;
  try {
    parsedEndpoint = endpoint ? new URL(endpoint) : null;
  } catch {
    parsedEndpoint = null;
  }

  if (!parsedEndpoint || parsedEndpoint.protocol !== "https:") {
    return {
      status: 500,
      message: isSpanish
        ? "Servicio de correo no disponible."
        : "Email service unavailable.",
    };
  }

  try {
    const response = await fetch(parsedEndpoint.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: trimmedEmail,
        message: trimmedMessage,
        language,
        html_format: getHtml(trimmedEmail, trimmedMessage, language),
        _subject: "Mensaje desde mi portafolio",
      }),
    });

    if (response.ok) {
      return {
        status: 200,
        message: isSpanish
          ? "Mensaje enviado correctamente."
          : "Message sent successfully.",
      };
    }

    return {
      status: response.status >= 400 ? response.status : 400,
      message: isSpanish
        ? "Error al enviar el mensaje."
        : "Error sending message.",
    };
  } catch {
    return {
      status: 500,
      message: isSpanish
        ? "Error al enviar el mensaje."
        : "Error sending message.",
    };
  }
}
