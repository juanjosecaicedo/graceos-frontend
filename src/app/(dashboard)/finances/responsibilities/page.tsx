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
  ItemTitle,
} from "@/components/ui/item"
import {CornerDownLeftIcon, ListCheckIcon, SquarePenIcon, Trash2Icon, BrushIcon, FolderOpen} from "lucide-react";
import {useMemo, useState} from "react";
import {Button} from "@/components/ui/button";
import {useTaxResponsibilitiesQuery} from "@/modules/commercial-users/hooks/useTaxResponsibilitiesQuery";
import {Filters, Responsibility} from "@/modules/commercial-users/types/tax-responsibilities";
import {formatDistanceToNow} from "date-fns";
import {es} from 'date-fns/locale';
import {Spinner} from "@/components/ui/spinner"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export default function ResponsibilitiesPage() {

  const form = useForm<ResponsibilitiesFormData>({
    resolver: zodResolver(responsibilitiesSchema),
    defaultValues: {
      name: '',
    }
  })

  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    page: 1,
    perPage: 20,
  })
  const [selectedResponsibility, setSelectedResponsibility] = useState<Responsibility | null>(null)

  const onSubmit = (data: ResponsibilitiesFormData) => {
    // todo save or update data

    form.reset()
    setSelectedResponsibility(null)
  }

  const {data, isLoading, isFetched} = useTaxResponsibilitiesQuery(filtersData)
  const responsibilitiesData = useMemo(() => data?.data || [], [data])


  const handlerEdit = (responsibility: Responsibility) => {
    setSelectedResponsibility(responsibility)
    form.reset({
      name: responsibility.name,
    })
  }

  return (
    <LayoutPage
      permission_view={PERMISSIONS.RESPONSIBILITIES.VIEW}
      breadcrumbs={[
        {label: "Responsabilidades"},
      ]}
      title="Responsabilidades fiscales"
      description="Gestión de responsabilidades fiscales"
    >

      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold mb-2 flex items-center gap-1">Listado <ListCheckIcon/></h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">

          <div className="space-y-2 col-span-2">
            {responsibilitiesData.map((responsibility) => (
              <Item key={responsibility.id} variant="outline">
                <ItemContent>
                  <ItemTitle className="text-xl">{responsibility.name}</ItemTitle>
                  <ItemDescription className="flex flex-col gap-2">
                    <span>Fecha de creación: {new Date(responsibility.createdAt).toLocaleDateString()}</span>
                    <span>Última actualización: {formatDistanceToNow(new Date(responsibility.updatedAt), {
                      addSuffix: true,
                      locale: es
                    })}</span>
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Button variant="outline" onClick={() => handlerEdit(responsibility)}>
                    <SquarePenIcon/>
                  </Button>
                  <Button variant="outline">
                    <Trash2Icon/>
                  </Button>
                </ItemActions>
              </Item>
            ))}
            {isLoading && (
              <div className="flex justify-center mt-2">
                <Spinner className="size-8 text-primary"/>
              </div>
            )}

            {isFetched && !responsibilitiesData.length && (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <FolderOpen/>
                  </EmptyMedia>
                  <EmptyTitle>Sin datos</EmptyTitle>
                  <EmptyDescription>No se encontraron responsabilidades fiscales</EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </div>
          <div className="transition duration-300 ease-in-out">
            <h2
              className="font-semibold mb-4">{selectedResponsibility ? 'Edita una Responsabilidad' : 'Agrega una Responsabilidad'}</h2>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <FormField
                  control={form.control}
                  name="name"
                  render={({field}) => (
                    <FormItem className="">
                      <FormControl className="p-2">
                        <InputGroup className="h-10">
                          <InputGroupInput placeholder="Nombre" {...field}/>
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
        </div>
      </div>
    </LayoutPage>
  )
}