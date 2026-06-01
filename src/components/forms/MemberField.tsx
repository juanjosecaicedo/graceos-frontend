import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { useId, useMemo, useState } from "react";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn, getAcronym } from "@/lib/utils";
import { Check, ChevronsUpDown } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { useMembers } from "@/modules/members/hooks/useMembersQueries";
import type { DocumentTypes } from "@/modules/members/types/members";

interface MemberFieldProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  emptyMessage?: string;
  churchId?: number;
  className?: string;
}

export default function MemberField<T extends FieldValues>({
  form,
  name,
  label,
  placeholder = "Seleccione un Miembro",
  emptyMessage = "No hay miembros",
  churchId,
  className,
}: MemberFieldProps<T>) {
  const comboboxId = useId();
  const [open, setOpen] = useState(false);

  const { data: membersData } = useMembers({
    perPage: 100,
    ...(churchId !== undefined && { church_id: churchId }),
  });

  const members = useMemo(
    () =>
      membersData?.data.map((m) => ({
        id: Number(m.id),
        full_name: `${m.attributes.first_name} ${m.attributes.last_name}`,
        color: m.attributes.color,
        document_type: m.attributes.document_type as DocumentTypes | null,
        document_number: m.attributes.document_number,
      })) ?? [],
    [membersData]
  );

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
                  className={cn("justify-between", !field.value && "text-muted-foreground")}
                >
                  {field.value
                    ? members.find((m) => m.id === field.value)?.full_name
                    : placeholder}
                  <ChevronsUpDown className="opacity-50" />
                </Button>
              </FormControl>
            </PopoverTrigger>
            <PopoverContent id={comboboxId} className="p-0">
              <Command>
                <CommandInput placeholder={placeholder} className="h-9" />
                <CommandList>
                  <CommandEmpty>{emptyMessage}</CommandEmpty>
                  <CommandGroup>
                    {members.map((member) => (
                      <CommandItem
                        value={member.full_name}
                        key={member.id}
                        onSelect={() => {
                          form.setValue(name, member.id as any);
                          setOpen(false);
                        }}
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: member.color }}
                        />
                        <div className="flex flex-col">
                          <span>{member.full_name}</span>
                          {member.document_type && (
                            <span className="text-xs">
                              {getAcronym(member.document_type)}
                              {member.document_number ? `: ${member.document_number}` : ""}
                            </span>
                          )}
                        </div>
                        <Check
                          className={cn(
                            "ml-auto",
                            member.id === field.value ? "opacity-100" : "opacity-0"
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
  );
}
