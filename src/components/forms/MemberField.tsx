import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { useEffect, useId, useRef, useState } from "react";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn, getAcronym } from "@/lib/utils";
import { Check, ChevronsUpDown } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { toast } from "@/hooks/use-toast";

interface MemberFieldProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  placeholder: string
  emptyMessage?: string;
  filters?: Record<string, any>
  churchId?: number; // Optional churchId to filter members by church
  className?: string
}

interface Member {
  id: number
  fullName: string
  firstName: string
  lastName: string
  email: string
  color: string
  documentType: "cedula" | "pasaporte" | "cedula_extranjeria" | "tarjeta_identidad" | "otro",
  documentNumber: string
}

export default function MemberField<T extends FieldValues>(
  {
    form,
    name,
    label,
    filters = {},
    placeholder = "Seleccione un Miembro",
    emptyMessage = "No hay miembros",
    churchId,
    className
  }: MemberFieldProps<T>) {
  const [members, setMembers] = useState<Member[]>([])
  const [open, setOpen] = useState(false)
  const comboboxId = useId()

  const fetchMembers = async () => {
    try {
      // Merge churchId into filters if provided
      const queryFilters = churchId ? { ...filters, churchId } : filters;
      const params = new URLSearchParams(queryFilters)
      const response = await fetch(`/api/members/field?${params.toString()}`, {
        method: "GET"
      })
      if (!response.ok) {
        throw new Error("Error al obtener los miembros")
      }
      const data = await response.json()
      if (data.error) {
        throw new Error(data.error)
      }
      setMembers(data.data || [])
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Error desconocido",
        variant: "destructive"
      })
    }
  }
  const firstFetch = useRef(true)
  useEffect(() => {
    if (firstFetch.current) {
      fetchMembers()
      firstFetch.current = false
    }
  }, [])

  // Re-fetch members when churchId changes
  useEffect(() => {
    if (!firstFetch.current && churchId !== undefined) {
      fetchMembers()
    }
  }, [churchId])


  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className={cn("flex flex-col", className)}>
          <FormLabel>{label}</FormLabel>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  aria-controls={comboboxId}
                  className={cn(
                    "justify-between",
                    !field.value && "text-muted-foreground"
                  )}
                >
                  {field.value
                    ? members.find(
                      (member) => member.id === field.value
                    )?.fullName
                    : placeholder}
                  <ChevronsUpDown className="opacity-50" />
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent id={comboboxId} className=" p-0">
              <Command>
                <CommandInput
                  placeholder={placeholder}
                  className="h-9"
                />
                <CommandList>
                  <CommandEmpty>{emptyMessage}</CommandEmpty>
                  <CommandGroup>
                    {members.map((member) => (
                      <CommandItem
                        value={member.fullName}
                        key={member.id}
                        onSelect={() => {
                          form.setValue(name, member.id as any)
                        }}
                      >
                        <span className="w-3 h-3 rounded-full" style={{
                          backgroundColor: member.color
                        }}></span>
                        <div className="flex flex-col">
                          <span>{member.fullName}</span>
                          <span className="text-xs">{getAcronym(member.documentType)}: {member.documentNumber}</span>
                        </div>
                        <Check
                          className={cn(
                            "ml-auto",
                            member.id === field.value
                              ? "opacity-100"
                              : "opacity-0"
                          )}
                        />

                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}