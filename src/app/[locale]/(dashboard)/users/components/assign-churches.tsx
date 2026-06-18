"use client"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription, DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Dispatch, SetStateAction, useState } from "react";
import { Button } from "@/components/ui/button";
import { UserAttributes } from "@/types/users";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import ChurchMultiSelect from "@/components/forms/ChurchMultiSelect";
import { Spinner } from "@/components/ui/spinner";
import { useQueryClient } from "@tanstack/react-query";
import { userKeys } from "@/lib/cache/user-keys";

import { useTranslation } from "@/context/i18n-context";

// As FormSchema is defined outside component, we need a way to translate its errors.
// We can update the validation inside the component or pass t function. 
// For now, let's keep it simple or redefine it inside the component.


export default function AssignChurches(
  {
    userToAssignChurch,
    // RENOMBRADO: 'setUserToAssignChurch' a 'setUserToAssignChurchAction'
    setUserToAssignChurchAction
  }:
    {
      userToAssignChurch: {
        user: UserAttributes
        showDialog: boolean,
        churchIds: number[]
      } | null,
      // RENOMBRADO: 'setUserToAssignChurch' a 'setUserToAssignChurchAction'
      setUserToAssignChurchAction: Dispatch<SetStateAction<{
        user: UserAttributes
        showDialog: boolean,
        churchIds: number[]
      } | null>>
    }
) {
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const FormSchema = z.object({
    churchIds: z.array(z.number()).nonempty(t("users.messages.select_at_least_one_church")),
  })

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      churchIds: []
    }
  })

  if (!userToAssignChurch) {
    return <></>;
  }

  const fullName = `${userToAssignChurch.user.name}`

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

      queryClient.invalidateQueries({ queryKey: userKeys.list({}) })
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
          <DialogTitle>{t("users.assign_churches.title", { fullName })}</DialogTitle>
          <DialogDescription>
            {t("users.assign_churches.description", { fullName })}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <ChurchMultiSelect
              form={form}
              name={"churchIds"}
              label={t("users.assign_churches.select_churches")}
              defaultValue={userToAssignChurch.churchIds}
            />
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">{t("common.cancel")}</Button>
              </DialogClose>
              <Button type="submit" disabled={loading}>
                {loading && (
                  <Spinner />
                )}
                {loading ? t("users.assign_churches.assigning") : t("users.assign_churches.assign")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}