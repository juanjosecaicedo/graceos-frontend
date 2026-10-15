import { NextRequest } from "next/server"
import api from "@/lib/api"
import axios from "axios"

function emailHtml(name: string, content: string): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Vista previa — ${name}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 2rem 1rem;
      background: #f4f4f5;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .preview-bar {
      max-width: 640px;
      margin: 0 auto 1rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 12px;
      color: #71717a;
    }
    .preview-bar span {
      background: #e4e4e7;
      border-radius: 4px;
      padding: 2px 8px;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    .email-container {
      max-width: 640px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,.12), 0 1px 2px rgba(0,0,0,.08);
      overflow: hidden;
    }
    .email-body {
      padding: 0;
    }
    .email-body > * {
      max-width: 100%;
    }
  </style>
</head>
<body>
  <div class="preview-bar">
    <span>Email</span>
    ${name}
  </div>
  <div class="email-container">
    <div class="email-body">
      ${content}
    </div>
  </div>
</body>
</html>`
}

function whatsappHtml(name: string, content: string): string {
  const escaped = content
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Vista previa — ${name}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 2rem 1rem;
      background: #ECE5DD;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      min-height: 100vh;
    }
    .preview-bar {
      max-width: 400px;
      margin: 0 auto 1rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 12px;
      color: #54656F;
    }
    .preview-bar span {
      background: #25D366;
      color: #fff;
      border-radius: 4px;
      padding: 2px 8px;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    .chat-wrap {
      max-width: 400px;
      margin: 0 auto;
      display: flex;
      justify-content: flex-end;
    }
    .bubble {
      background: #DCF8C6;
      border-radius: 8px 0 8px 8px;
      padding: 10px 14px;
      max-width: 85%;
      white-space: pre-wrap;
      word-break: break-word;
      box-shadow: 0 1px 1px rgba(0,0,0,.13);
      font-size: 14.2px;
      line-height: 1.6;
      color: #111B21;
    }
  </style>
</head>
<body>
  <div class="preview-bar">
    <span>WhatsApp</span>
    ${name}
  </div>
  <div class="chat-wrap">
    <div class="bubble">${escaped}</div>
  </div>
</body>
</html>`
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const html = (body: string, status = 200) =>
    new Response(body, {
      status,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    })

  try {
    const { id } = await params
    const { data } = await api.get(`/communication-templates/${id}`)

    const attrs = data?.data?.attributes ?? data?.attributes
    if (!attrs) {
      return html("<p>Plantilla no encontrada.</p>", 404)
    }

    return attrs.type === "whatsapp"
      ? html(whatsappHtml(attrs.name, attrs.content))
      : html(emailHtml(attrs.name, attrs.content))
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status ?? 500
      return html(`<p>Error ${status}: no se pudo cargar la plantilla.</p>`, status)
    }
    return html("<p>Error interno del servidor.</p>", 500)
  }
}
