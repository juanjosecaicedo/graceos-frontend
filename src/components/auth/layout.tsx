import Image from "next/image";
import { useSettings } from "@/context/settings-context";
import { useTranslation } from "@/context/i18n-context";

export default function AuthLayout(
  {
    title,
    description = 'Sistema de Administración de Iglesia',
    children
  }: {
    title: string
    description?: string
    children?: React.ReactNode
  }) {
  const { get } = useSettings()
  const banner = get<string | null>('app_banner')
  const { t } = useTranslation()

  return (
    <div className="w-full lg:grid lg:grid-cols-2  lg:min-h-[100vh]">
      <div className="flex items-center justify-center py-12">
        <div className="mx-auto grid w-[350px] gap-6">
          <div className="grid gap-2 text-center">
            <h1 className="text-3xl font-bold">{t(title)}</h1>
            <p className="text-balance text-muted-foreground">
              {t(description)}
            </p>
          </div>
          {children}
        </div>
      </div>
      <div className="hidden bg-muted lg:block">
        <Image
          src={banner ? banner : "/placeholder.svg"}
          alt="Image"
          width={banner ? "1920" : "1920"}
          height={banner ? "300" : "1080"}
          className="h-[100vh] w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  )
}