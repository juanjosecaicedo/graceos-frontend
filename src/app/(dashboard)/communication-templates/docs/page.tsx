import {PERMISSIONS} from "@/lib/permissions";
import {LayoutPage} from "@/app/(dashboard)/layoutPage";
import CodeBlock from "@/app/(dashboard)/communication-templates/components/Codeblock";

export default function DocsPage() {
  const reactExample = `
    'use client'

import { useState, useEffect } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)
  const [isEven, setIsEven] = useState(true)
  
  useEffect(() => {
    setIsEven(count % 2 === 0)
  }, [count])
  
  return (
    <div className="p-4 border rounded-lg">
      <h2 className="text-2xl font-bold mb-4">
        Contador: {count}
      </h2>
      <p className="mb-4">
        El número es: {isEven ? 'Par' : 'Impar'}
      </p>
      <div className="flex gap-2">
        <button 
          onClick={() => setCount(count + 1)}
          className="px-4 py-2 bg-blue-500 text-white rounded"
        >
          Incrementar
        </button>
        <button 
          onClick={() => setCount(count - 1)}
          className="px-4 py-2 bg-red-500 text-white rounded"
        >
          Decrementar
        </button>
        <button 
          onClick={() => setCount(0)}
          className="px-4 py-2 bg-gray-500 text-white rounded"
        >
          Reset
        </button>
      </div>
    </div>
  )
}
  `.trim();


  return (
    <LayoutPage
      permission_view={PERMISSIONS.COMMUNICATION_TEMPLATES.VIEW}
      breadcrumbs={[
        {label: "Plantillas de comunicación", href: "/communication-templates"},
        {
          label: "Documentación",
        }
      ]}
      title="Documentación de plantillas de comunicación"
      description="Esta página proporciona información detallada las utilizas que puedes utilzar en las plantillas de comunicación."
    >
      <div>
        <CodeBlock
          code={reactExample}
          lang="tsx"
          fileName="components/Counter.tsx"
          highlightLines={[9]}
        />
      </div>
    </LayoutPage>
  );
}