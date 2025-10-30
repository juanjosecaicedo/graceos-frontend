import {
  createHighlighter,
  bundledLanguages,
  type BundledLanguage,
  type Highlighter
} from 'shiki'

let highlighterInstance: Highlighter | null = null

// Crear instancia singleton del highlighter (optimización)
export async function getShikiHighlighter() {
  if (!highlighterInstance) {
    highlighterInstance = await createHighlighter({
      themes: ['github-dark', 'github-light'],
      langs: Object.keys(bundledLanguages) as BundledLanguage[]
    })
  }
  return highlighterInstance
}

interface HighlightOptions {
  code: string
  lang: string
  theme?: 'light' | 'dark'
  highlightLines?: number[]
  showLineNumbers?: boolean
  fileName?: string
}

export async function highlightCode(
  {
    code,
    lang,
    theme = 'dark',
    highlightLines = [],
    showLineNumbers = true,
  }: HighlightOptions) {
  const highlighter = await getShikiHighlighter()

  const themeName = theme === 'dark' ? 'github-dark' : 'github-light'

  // Generar HTML con highlight
  const html = highlighter.codeToHtml(code.trim(), {
    lang,
    theme: themeName,
    transformers: [
      {
        // Agregar números de línea y highlight de líneas específicas
        line(node, line) {
          node.properties['data-line'] = line

          if (highlightLines.includes(line)) {
            this.addClassToHast(node, 'highlighted')
          }

          if (showLineNumbers) {
            this.addClassToHast(node, 'line-number')
          }
        },
        // Agregar lenguaje como atributo
        pre(node) {
          node.properties['data-language'] = lang
        }
      }
    ]
  })

  return html
}

// Función para validar si el lenguaje es soportado
export function isLanguageSupported(lang: string): boolean {
  return lang in bundledLanguages
}

// Obtener todos los lenguajes soportados
export function getSupportedLanguages() {
  return Object.keys(bundledLanguages)
}