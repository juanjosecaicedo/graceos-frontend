'use client'

import {PERMISSIONS} from "@/lib/permissions"
import {useForm} from "react-hook-form";
import {
  TaxResponsibilityFormData,
  taxResponsibilitySchema
} from "@/modules/commercial-users/validations/tax-responsibilities";
import {zodResolver} from "@hookform/resolvers/zod";
import {LayoutPage} from "@/app/[locale]/(dashboard)/layoutPage";
import {Form, FormControl, FormField, FormItem, FormMessage} from "@/components/ui/form";
import {InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput} from "@/components/ui/input-group";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item"
import {CornerDownLeftIcon, ListCheckIcon, SquarePenIcon, Trash2Icon, FolderOpen} from "lucide-react";
import {useMemo, useState} from "react";
import {Button} from "@/components/ui/button";
import {useTaxResponsibilitiesQuery} from "@/modules/commercial-users/hooks/useTaxResponsibilitiesQuery";
import {Filters, Responsibility} from "@/modules/commercial-users/types/tax-responsibilities";
import {formatDistanceToNow} from "date-fns";
import {es} from 'date-fns/locale';
import {Spinner} from "@/components/ui/spinner"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {useTaxResponsibilitiesMutations} from "@/modules/commercial-users/hooks/useTaxResponsibilitiesMutations";
import {AlertConfirm} from "@/components/alert-confirm";
import {usePermissions} from "@/components/auth/permission-guard";

export default function ResponsibilitiesPage() {

  const form = useForm<TaxResponsibilityFormData>({
    resolver: zodResolver(taxResponsibilitySchema),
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
  const [confirmOpen, setConfirmOpen] = useState(false);

  const {create, update, destroy, isLoading: isLoadingMutation} = useTaxResponsibilitiesMutations()

  const onSubmit = (data: TaxResponsibilityFormData) => {
    if (selectedResponsibility) {
      update.mutate({...data, id: selectedResponsibility.id})
    } else {
      create.mutate(data)
    }

    form.reset({
      name: '',
    })
    setSelectedResponsibility(null)
  }

  const {data, isLoading, isFetched} = useTaxResponsibilitiesQuery(filtersData)
  const responsibilitiesData = useMemo(() => data?.data || [], [data])

  const handlerEdit = (responsibility: Responsibility) => {
    setSelectedResponsibility(responsibility)
    form.reset({
      name: responsibility.name,
    })
    form.setFocus('name')
  }

  const handlerConfirmDelete = () => {
    if (!selectedResponsibility) return

    // @ts-ignore
    destroy.mutate(selectedResponsibility.id)
    setConfirmOpen(false)
    setSelectedResponsibility(null)
  }

  const {hasPermission} = usePermissions()
  const canEdit = hasPermission(PERMISSIONS.RESPONSIBILITIES.EDIT)
  const canDelete = hasPermission(PERMISSIONS.RESPONSIBILITIES.DELETE)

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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="space-y-2 col-span-1">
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
                  {canEdit && (
                    <Button variant="outline" onClick={() => handlerEdit(responsibility)}>
                      <SquarePenIcon/>
                    </Button>
                  )}

                  {canDelete && (
                    <Button variant="outline" onClick={() => {
                      setConfirmOpen(true)
                      setSelectedResponsibility(responsibility)
                    }}>
                      <Trash2Icon/>
                    </Button>
                  )}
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
                              {isLoadingMutation ? <Spinner className="mr-2"/> : <CornerDownLeftIcon/>}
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
        <AlertConfirm
          open={confirmOpen}
          onConfirm={handlerConfirmDelete}
          onCancel={() => {
            setSelectedResponsibility(null)
            setConfirmOpen(false)
          }}
          title={selectedResponsibility ? `Eliminar ${selectedResponsibility.name}` : 'Confirmar eliminación'}
          message={selectedResponsibility ? `¿Seguro que deseas eliminar "${selectedResponsibility.name}"? Esta acción no se puede deshacer.` : ''}
          confirmText={isLoadingMutation ? 'Eliminando...' : 'Eliminar'}
          cancelText="Cancelar"
        />
      </div>
    </LayoutPage>
  )
}