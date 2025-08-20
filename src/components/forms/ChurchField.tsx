import type {FieldValues, Path, UseFormReturn} from "react-hook-form";
import * as React from "react";
import {useEffect, useRef, useState} from "react";
import {FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {Button} from "@/components/ui/button";
import {cn} from "@/lib/utils";
import {Check, ChevronsUpDown} from "lucide-react";
import {Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList} from "@/components/ui/command";
import {toast} from "@/hooks/use-toast";
import {apiClient} from "@/lib/api-client";
import {useAuth} from "@/context/auth-context";

interface FieldProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  placeholder?: string
  emptyMessage?: string;
  filters?: Record<string, any>
  inChurch?: boolean
}

interface Church {
  id: number
  name: string
  email: string
  color: string
}

export default function ChurchField<T extends FieldValues>(
  {
    form,
    name,
    label,
    filters = {},
    placeholder = "Seleccione un Iglesia",
    emptyMessage = "No hay iglesias",
    inChurch = false
  }: FieldProps<T>) {
  const [churches, setChurches] = useState<Church[]>([])
  const [messageEmpty, setMessageEmpty] = useState(emptyMessage)

  const fetchChurches = async () => {
    try {
      const response = await apiClient.fields.churches()
      const {data} = response
      if (data.length === 1 && inChurch) {
        setChurches([])
        setMessageEmpty("No hay otras iglesias")
        return
      }

      setChurches(response.data || [])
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
      fetchChurches()
      firstFetch.current = false
    }
  }, [])

  const auth = useAuth()
  console.log(form.getValues(name))

  if (!form.getValues(name) && auth.user?.churchId) {
    form.setValue(name, auth.user.churchId as any)
  }

  if (!auth.user?.isGlobal) {
    return <></>
  }

  return (
    <FormField
      control={form.control}
      name={name}
      render={({field}) => (
        <FormItem className="flex flex-col">
          <FormLabel>{label}</FormLabel>
          <Popover>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  variant="outline"
                  role="combobox"
                  className={cn(
                    "justify-between",
                    !field.value && "text-muted-foreground"
                  )}
                >
                  {field.value
                    ? churches.find(
                      (church) => church.id === field.value
                    )?.name
                    : placeholder}
                  <ChevronsUpDown className="opacity-50"/>
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent className=" p-0">
              <Command>
                <CommandInput
                  placeholder={placeholder}
                  className="h-9"
                />
                <CommandList>
                  <CommandEmpty>{messageEmpty}</CommandEmpty>
                  <CommandGroup>
                    {churches.map((church) => (
                      <CommandItem
                        value={church.name}
                        key={church.id}
                        onSelect={() => {
                          form.setValue(name, church.id as any)
                        }}
                      >
                        <span className="w-3 h-3 rounded-full" style={{
                          backgroundColor: church.color
                        }}></span>
                        {church.name}
                        <Check
                          className={cn(
                            "ml-auto",
                            church.id === field.value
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
          <FormMessage/>
        </FormItem>
      )}
    />
  )
}