import { use } from 'react'
import {highlightCode} from '@/lib/shiki'
import CopyButton from "@/app/[locale]/(dashboard)/communication-templates/components/Copybutton";
import "@/app/highlight.css"

interface CodeBlockProps {
  code: string
  lang: string
  fileName?: string
  highlightLines?: number[]
  showLineNumbers?: boolean
  theme?: 'light' | 'dark'
}

export default function CodeBlock(
  {
    code,
    lang,
    fileName,
    highlightLines = [],
    showLineNumbers = true,
    theme = 'dark'
  }: CodeBlockProps) {

  const html: string = use(highlightCode({
    code,
    lang,
    theme,
    highlightLines,
    showLineNumbers
  }))

  return (
    <div className="code-block-wrapper">
      {fileName && (
        <div className="code-block-header p-2 flex justify-between items-center bg-[#161b22] border-b-2 border-[#30363d]">
          <span className="file-name">{fileName}</span>
          <CopyButton code={code}/>
        </div>
      )}
      {!fileName && (
        <div className="code-block-copy">
          <CopyButton code={code}/>
        </div>
      )}
      <div
        className="code-block-content"
        dangerouslySetInnerHTML={{__html: html}}
      />
    </div>
  )
}