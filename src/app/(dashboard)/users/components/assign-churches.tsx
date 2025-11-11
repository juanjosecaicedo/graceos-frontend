"use client"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription, DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {Dispatch, SetStateAction, useState} from "react";
import {Button} from "@/components/ui/button";
import {User} from "@/types/users";
import {z} from "zod";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Form} from "@/components/ui/form";
import ChurchMultiSelect from "@/components/forms/ChurchMultiSelect";
import {Spinner} from "@/components/ui/spinner";
import {useQueryClient} from "@tanstack/react-query";
import {userKeys} from "@/lib/cache/user-keys";

const FormSchema = z.object({
  churchIds: z.array(z.number()).nonempty("Debe seleccionar al menos una iglesia"),
})

export default function AssignChurches(
  {
    userToAssignChurch,
    // RENOMBRADO: 'setUserToAssignChurch' a 'setUserToAssignChurchAction'
    setUserToAssignChurchAction
  }:
  {
    userToAssignChurch: {
      user: User
      showDialog: boolean,
      churchIds: number[]
    } | null,
    // RENOMBRADO: 'setUserToAssignChurch' a 'setUserToAssignChurchAction'
    setUserToAssignChurchAction: Dispatch<SetStateAction<{
      user: User
      showDialog: boolean,
      churchIds: number[]
    } | null>>
  }
) {
  if (!userToAssignChurch) {
    return <></>;
  }

  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();
  const fullName = `${userToAssignChurch.user.firstName} ${userToAssignChurch.user.lastName}`

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      churchIds: []
    }
  })

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    try {
      setLoading(true)
      await fetch(`/api/users/assign-churches`, {
        method: "POST",
        body: JSON.stringify({
          id: userToAssignChurch.user.id,
          ...data
        })
      })

      queryClient.invalidateQueries({queryKey: userKeys.list({})})
      // USO DEL NUEVO PROP
      setUserToAssignChurchAction(null)
    } catch (e) {
      console.error("Error al asignar iglesias:", e)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={userToAssignChurch.showDialog} onOpenChange={(open) => {
      // USO DEL NUEVO PROP
      setUserToAssignChurchAction({
        user: userToAssignChurch.user,
        showDialog: open,
        churchIds: userToAssignChurch.churchIds
      })
    }}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Asignar iglesias a {fullName}</DialogTitle>
          <DialogDescription>
            Al asignar una iglesia {fullName}, {fullName} podrá acceder a todas las funciones de la iglesia.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <ChurchMultiSelect
              form={form}
              name={"churchIds"}
              label={"Seleccione las iglesias"}
              defaultValue={userToAssignChurch.churchIds}
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancelar</Button>
              </DialogClose>
              <Button type="submit" disabled={loading}>
                {loading && (
                  <Spinner/>
                )}
                {loading ? "Asignando..." : "Asignar"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}