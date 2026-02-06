import SetupWizardStepper from "@/modules/setup/components/SetupWizardStepper"

export const metadata = {
  title: "Configuración Inicial | Administración Eclesiástica",
  description: "Asistente de configuración inicial para su sistema de administración de iglesia.",
}

export default function SetupPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background">
      <div className="w-full max-w-4xl animate-in fade-in zoom-in duration-500">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-2 italic">
            App <span className="text-primary">Church</span>
          </h1>
          <p className="text-muted-foreground">Potenciando el ministerio a través de la tecnología</p>
        </div>
        <SetupWizardStepper />
        <p className="mt-8 text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} App Church. Todos los derechos reservados.
        </p>
      </div>
    </div>
  )
}
