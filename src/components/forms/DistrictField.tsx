import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { useEffect, useId, useRef, useState } from "react";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Check, ChevronsUpDown } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { toast } from "@/hooks/use-toast";

interface DistrictFieldProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  emptyMessage?: string;
}

interface District {
  id: number;
  name: string;
}

export default function DistrictField<T extends FieldValues>({
  form,
  name,
  label,
  placeholder = "Seleccione un distrito",
  emptyMessage = "No hay distritos",
}: DistrictFieldProps<T>) {
  const [districts, setDistricts] = useState<District[]>([])
  const [open, setOpen] = useState(false)
  const comboboxId = useId()
  const firstFetch = useRef(true)

  const fetchDistricts = async () => {
    try {
      const response = await fetch("/api/districts?perPage=100", { method: "GET" })
      if (!response.ok) throw new Error("Error al obtener los distritos")
      const data = await response.json()
      if (data.error) throw new Error(data.error)
      setDistricts(data.data || [])
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Error desconocido",
        variant: "destructive",
      })
    }
  }

  useEffect(() => {
    if (firstFetch.current) {
      fetchDistricts()
      firstFetch.current = false
    }
  }, [])

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col">
          <FormLabel>{label}</FormLabel>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  aria-controls={comboboxId}
                  className={cn("justify-between", !field.value && "text-muted-foreground")}
                >
                  {field.value
                    ? districts.find((d) => d.id === field.value)?.name
                    : placeholder}
                  <ChevronsUpDown className="opacity-50" />
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent id={comboboxId} className="p-0">
              <Command>
                <CommandInput placeholder="Buscar distrito..." className="h-9" />
                <CommandList>
                  <CommandEmpty>{emptyMessage}</CommandEmpty>
                  <CommandGroup>
                    <CommandItem
                      value="none"
                      onSelect={() => {
                        form.setValue(name, null as any)
                        setOpen(false)
                      }}
                    >
                      Sin distrito
                      <Check className={cn("ml-auto", !field.value ? "opacity-100" : "opacity-0")} />
                    </CommandItem>
                    {districts.map((district) => (
                      <CommandItem
                        value={district.name}
                        key={district.id}
                        onSelect={() => {
                          form.setValue(name, district.id as any)
                          setOpen(false)
                        }}
                      >
                        {district.name}
                        <Check
                          className={cn("ml-auto", district.id === field.value ? "opacity-100" : "opacity-0")}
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
