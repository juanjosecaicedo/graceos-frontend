import { useEffect, useMemo } from "react"
import { useForm, type Resolver, type UseFormReturn } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { getMemberFormSchema, type MemberFormValues } from "../validations/memberFormValidation"
import { DEFAULT_COLOR } from "@/lib/utils"
import { useTranslation, type TFunction } from "@/context/i18n-context"

export function getDefaultMemberFormValues(initialData?: Partial<MemberFormValues>): MemberFormValues {
  return {
    personal: {
      firstName: initialData?.personal?.firstName || "",
      lastName: initialData?.personal?.lastName || "",
      documentType: initialData?.personal?.documentType,
      documentNumber: initialData?.personal?.documentNumber || "",
      email: initialData?.personal?.email || "",
      phone: initialData?.personal?.phone || "",
      address: initialData?.personal?.address || "",
      birthDate: initialData?.personal?.birthDate || "",
      gender: initialData?.personal?.gender,
      maritalStatus: initialData?.personal?.maritalStatus,
      color: initialData?.personal?.color || DEFAULT_COLOR,
      churchId: initialData?.personal?.churchId ?? null,
    },
    ministerial: {
      membershipDate: initialData?.ministerial?.membershipDate || "",
      baptized: initialData?.ministerial?.baptized ?? false,
      baptismDate: initialData?.ministerial?.baptismDate || "",
      spiritualLevel: initialData?.ministerial?.spiritualLevel || "new_believer",
      isPastor: initialData?.ministerial?.isPastor ?? false,
      skills: initialData?.ministerial?.skills || [],
      availability: initialData?.ministerial?.availability || "",
    },
    additional: {
      emergencyContact: initialData?.additional?.emergencyContact || { name: "", phone: "", relationship: "" },
      status: initialData?.additional?.status || "active",
      notes: initialData?.additional?.notes || "",
    },
  }
}

export type MemberSectionKey = "personal" | "ministerial" | "additional"

export interface MemberSectionConfig {
  key: MemberSectionKey
  title: string
  description: string
}

export function getMemberSections(t: TFunction, _isPublic = false): MemberSectionConfig[] {
  return [
    {
      key: "personal",
      title: t("members.form_stepper.personal"),
      description: "Nombre, documento, datos de contacto y residencia",
    },
    {
      key: "ministerial",
      title: t("members.form_stepper.ministerial"),
      description: "Bautismo, nivel espiritual, rol y habilidades",
    },
    {
      key: "additional",
      title: t("members.form_stepper.additional"),
      description: "Contacto de emergencia, estado del miembro y notas",
    },
  ]
}

interface UseMemberFormOptions {
  initialData?: Partial<MemberFormValues>
  isPublic?: boolean
}

export function useMemberForm({ initialData, isPublic = false }: UseMemberFormOptions = {}) {
  const { t } = useTranslation()

  const defaultValues = useMemo(() => getDefaultMemberFormValues(initialData), [initialData])
  const formSchema = useMemo(() => getMemberFormSchema(t), [t])
  const sections = useMemo(() => getMemberSections(t, isPublic), [t, isPublic])

  const form: UseFormReturn<MemberFormValues> = useForm<MemberFormValues>({
    resolver: zodResolver(formSchema) as Resolver<MemberFormValues>,
    defaultValues,
    mode: "onChange",
  })

  useEffect(() => {
    if (!initialData?.ministerial?.membershipDate && !form.getValues("ministerial.membershipDate")) {
      form.setValue("ministerial.membershipDate", new Date().toISOString().split("T")[0])
    }
  }, [initialData, form])

  return {
    form,
    t,
    sections,
  }
}
