'use client'

import {PERMISSIONS} from "@/lib/permissions"
import {useForm} from "react-hook-form";
import {ResponsibilitiesFormData, responsibilitiesSchema} from "@/lib/validations";
import {zodResolver} from "@hookform/resolvers/zod";
import {LayoutPage} from "@/app/(dashboard)/layoutPage";
import {Form, FormControl, FormField, FormItem, FormMessage} from "@/components/ui/form";

import {InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput} from "@/components/ui/input-group";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import {CornerDownLeftIcon, FilePlusIcon, ListCheckIcon, SquarePenIcon, Trash2Icon} from "lucide-react";
import {useState} from "react";
import {Button} from "@/components/ui/button";

interface Responsibility {
  id: number
  name: string
  createdAt: string
  updatedAt: string
}

export default function ResponsibilitiesPage() {

  const form = useForm<ResponsibilitiesFormData>({
    resolver: zodResolver(responsibilitiesSchema),
    defaultValues: {
      name: '',
    }
  })

  const [responsibilities, setResponsibilities] = useState<Responsibility[]>([])
  const [visibleForm, setVisibleForm] = useState(false)

  const onSubmit = (data: ResponsibilitiesFormData) => {
    form.reset()
    setResponsibilities([
      ...responsibilities,
      {
        id: responsibilities.length + 1,
        name: data.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    ])
  }


  return (
    <LayoutPage
      permission_view={PERMISSIONS.RESPONSIBILITIES.VIEW}
      breadcrumbs={[
        {label: "Responsabilidades", href: "/finances/responsibilities"},
      ]}
      title="Responsabilidades fiscales"
      description="Gestión de responsabilidades fiscales"
    >

      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold mb-2 flex items-center gap-1">Listado <ListCheckIcon/></h3>
          {!visibleForm && (
            <Button onClick={() => setVisibleForm(!visibleForm)}>
              <FilePlusIcon/>
            </Button>
          )}
        </div>
        <div className="min-h-10 mb-2">
          {visibleForm && (
            <div className="transition duration-300 ease-in-out">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                  control={form.control}
                  name="name"
                  render={({field}) => (
                    <FormItem className="">
                      <FormControl className="p-2">
                        <InputGroup className="h-10">
                          <InputGroupInput placeholder="Nombre" {...field} onBlur={() => setVisibleForm(!visibleForm)}/>
                          <InputGroupAddon align="inline-end">
                            <InputGroupButton variant="default" type="submit">
                              <CornerDownLeftIcon/>
                            </InputGroupButton>
                          </InputGroupAddon>
                        </InputGroup>
                      </FormControl>
                      <FormMessage/>
                    </FormItem>
                  )}
                />
              </form>
            </Form>
            </div>
          )}
        </div>
        <div className="space-y-4">
          {responsibilities.map((responsibility) => (
            <Item key={responsibility.id} className="bg-white shadow-md rounded-lg p-4">
              <ItemContent>
                <ItemTitle>{responsibility.name}</ItemTitle>
                <ItemDescription className="flex flex-col gap-2">
                  <span>Fecha de creación: {new Date(responsibility.createdAt).toLocaleDateString()}</span>
                  <span>Última actualización: {new Date(responsibility.updatedAt).toLocaleDateString()}</span>
                </ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button variant="outline">
                  <SquarePenIcon/>
                </Button>
                <Button variant="outline">
                  <Trash2Icon/>
                </Button>
              </ItemActions>
            </Item>
          ))}
        </div>
      </div>
    </LayoutPage>
  )
}