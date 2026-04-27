import {PERMISSIONS} from "@/lib/permissions";
import {LayoutPage} from "@/app/[locale]/(dashboard)/layoutPage";
import CodeBlock from "@/app/[locale]/(dashboard)/communication-templates/components/Codeblock";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {tabsDocs} from "@/app/[locale]/(dashboard)/communication-templates/components/tabs-docs";

// Evitar SSG para esta página ya que el highlight puede tardar en la primera carga
export const dynamic = 'force-dynamic'

export default function DocsPage() {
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
      <div className="mt-10">
        <div className='w-full'>
          <Tabs defaultValue='html' className='flex-row'>
            <TabsList className='bg-background h-full flex-col rounded-none border-l p-0 w-[10rem]'>
              {tabsDocs.map(tab => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className='bg-background data-[state=active]:border-primary dark:data-[state=active]:border-primary h-full w-full justify-start rounded-none border-1 border-l-2 border-transparent data-[state=active]:shadow-none'
                >
                  {tab.name}
                </TabsTrigger>
              ))}
            </TabsList>
            {tabsDocs.map(tab => (
              <TabsContent key={tab.value} value={tab.value} className="max-w-[calc(100vw-25rem)]">
                <p className="text-sm">{tab.description}</p>
                <CodeBlock code={tab.content.trim()} lang="tsx" fileName={tab.name}/>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </LayoutPage>
  );
}