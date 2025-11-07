import {
  createHighlighter,
  bundledLanguages,
  type BundledLanguage,
  type Highlighter
} from 'shiki'

// Singleton basado en promesa a nivel de módulo para evitar múltiples instancias
let highlighterPromise: Promise<Highlighter> | null = null
let highlighterInstance: Highlighter | null = null

// Lista mínima de lenguajes necesarios para acelerar la inicialización
const MIN_LANGS = [
  'tsx', 'ts', 'jsx', 'js',
  'bash', 'sh', 'shell', 'json',
  'html', 'css', 'sql', 'markdown', 'mdx',
  'yaml', 'toml', 'ini', 'docker', 'diff',
  'git-commit', 'git-rebase', 'xml', 'text'
] as const

const SHIKI_LANGS: BundledLanguage[] = MIN_LANGS.filter(
  (l) => l in bundledLanguages
) as unknown as BundledLanguage[]

export async function getShikiHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ['github-dark', 'github-light'],
      langs: SHIKI_LANGS
    }).then((h) => {
      highlighterInstance = h
      return h
    })
  }
  return highlighterPromise
}

// Permite liberar la instancia de Shiki manualmente si fuera necesario
export function disposeShikiHighlighter() {
  if (highlighterInstance) {
    highlighterInstance.dispose()
    highlighterInstance = null
    highlighterPromise = null
  }
}

interface HighlightOptions {
  code: string
  lang: string
  theme?: 'light' | 'dark'
  highlightLines?: number[]
  showLineNumbers?: boolean
  fileName?: string
}

// Caché en memoria del HTML resultante para evitar recomputaciones costosas
const highlightCache = new Map<string, string>()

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

  // Fallback si el lenguaje no está soportado por el bundle actual
  const useLang = (lang in bundledLanguages) ? lang : 'text'

  const cacheKey = `${useLang}|${themeName}|${showLineNumbers}|${highlightLines.join(',')}|${code}`
  const cached = highlightCache.get(cacheKey)
  if (cached) return cached

  // Generar HTML con highlight
  const html = highlighter.codeToHtml(code.trim(), {
    lang: useLang,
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
          node.properties['data-language'] = useLang
        }
      }
    ]
  })

  highlightCache.set(cacheKey, html)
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