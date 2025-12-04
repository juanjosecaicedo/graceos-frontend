'use client'

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useInvoiceRulesMutations } from "../hooks/useInvoiceRulesHooks";
import { InvoiceRulesApi } from "../api-client/invoiceRules";
import { ArrowLeft, Plus, Trash2, Loader2 } from "lucide-react";
import Link from "next/link";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const ruleFormSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  description: z.string().optional(),
  priority: z.number().min(0),
  active: z.boolean(),
  conditions: z.array(z.object({
    field: z.string(),
    operator: z.string(),
    value: z.any(),
  })).min(1, "Debe agregar al menos una condición"),
  actions: z.array(z.object({
    type: z.string(),
    field: z.string().optional(),
    value: z.any().optional(),
  })).min(1, "Debe agregar al menos una acción"),
});

type RuleFormData = z.infer<typeof ruleFormSchema>;

export default function EditRuleForm() {
  const router = useRouter();
  const params = useParams();
  const ruleId = parseInt(params.id as string);
  const { updateRule } = useInvoiceRulesMutations();

  const [loading, setLoading] = useState(true);
  const [conditions, setConditions] = useState([
    { field: "", operator: "equals", value: "" }
  ]);

  const [actions, setActions] = useState([
    { type: "setField", field: "", value: "" }
  ]);

  const form = useForm<RuleFormData>({
    resolver: zodResolver(ruleFormSchema),
    defaultValues: {
      name: "",
      description: "",
      priority: 0,
      active: true,
      conditions: [{ field: "", operator: "equals", value: "" }],
      actions: [{ type: "setField", field: "", value: "" }],
    }
  });

  // Sync local state to form values
  useEffect(() => {
    form.setValue('conditions', conditions);
  }, [conditions, form]);

  useEffect(() => {
    form.setValue('actions', actions);
  }, [actions, form]);

  useEffect(() => {
    const loadRule = async () => {
      try {
        const response = await InvoiceRulesApi.getOne(ruleId);
        const rule = response.data;

        // Parse conditions and actions if they are strings
        let parsedConditions = rule.conditions;
        let parsedActions = rule.actions;

        if (typeof rule.conditions === 'string') {
          try {
            parsedConditions = JSON.parse(rule.conditions);
          } catch (e) {
            parsedConditions = [{ field: "", operator: "equals", value: "" }];
          }
        }

        if (typeof rule.actions === 'string') {
          try {
            parsedActions = JSON.parse(rule.actions);
          } catch (e) {
            parsedActions = [{ type: "setField", field: "", value: "" }];
          }
        }

        // Ensure they are arrays
        if (!Array.isArray(parsedConditions)) {
          parsedConditions = [{ field: "", operator: "equals", value: "" }];
        }

        if (!Array.isArray(parsedActions)) {
          parsedActions = [{ type: "setField", field: "", value: "" }];
        }

        form.reset({
          name: rule.name,
          description: rule.description || "",
          priority: rule.priority,
          active: rule.active,
          conditions: parsedConditions,
          actions: parsedActions,
        });

        setConditions(parsedConditions);
        setActions(parsedActions);
      } catch (error) {
        console.error("Error loading rule:", error);
      } finally {
        setLoading(false);
      }
    };

    loadRule();
  }, [ruleId, form]);

  const onSubmit = async (data: RuleFormData) => {
    try {
      await updateRule.mutateAsync({
        id: ruleId,
        data: data
      });
      router.push('/finances/invoices/rules');
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const addCondition = () => {
    setConditions([...conditions, { field: "", operator: "equals", value: "" }]);
  };

  const removeCondition = (index: number) => {
    setConditions(conditions.filter((_, i) => i !== index));
  };

  const updateCondition = (index: number, key: string, value: any) => {
    const newConditions = [...conditions];
    newConditions[index] = { ...newConditions[index], [key]: value };
    setConditions(newConditions);
  };

  const addAction = () => {
    setActions([...actions, { type: "setField", field: "", value: "" }]);
  };

  const removeAction = (index: number) => {
    setActions(actions.filter((_, i) => i !== index));
  };

  const updateAction = (index: number, key: string, value: any) => {
    const newActions = [...actions];
    newActions[index] = { ...newActions[index], [key]: value };
    setActions(newActions);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/finances/invoices/rules">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Editar Regla de Facturación</h1>
          <p className="text-muted-foreground">
            Modifica la regla automática para la generación de facturas
          </p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información General</CardTitle>
              <CardDescription>
                Define el nombre y descripción de la regla
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej: Aplicar IVA 19%" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descripción (Opcional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe qué hace esta regla..."
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prioridad</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormDescription>
                      Las reglas con mayor prioridad se ejecutan primero
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Condiciones</CardTitle>
              <CardDescription>
                Define cuándo se debe aplicar esta regla
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {conditions.map((condition, index) => (
                <div key={index} className="flex gap-2 items-start p-4 border rounded-lg">
                  <div className="flex-1 grid grid-cols-3 gap-2">
                    <Select
                      value={condition.field}
                      onValueChange={(value) => updateCondition(index, 'field', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar Campo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="invoice.totalAmount">Monto Total de Factura</SelectItem>
                        <SelectItem value="invoice.customerName">Nombre del Cliente</SelectItem>
                        <SelectItem value="invoice.customerEmail">Email del Cliente</SelectItem>
                        <SelectItem value="invoice.notes">Notas de Factura</SelectItem>
                        <SelectItem value="items.length">Número de Items</SelectItem>
                        <SelectItem value="customer.identification">Identificación Cliente</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select
                      value={condition.operator}
                      onValueChange={(value) => updateCondition(index, 'operator', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="equals">Igual a</SelectItem>
                        <SelectItem value="greaterThan">Mayor que</SelectItem>
                        <SelectItem value="lessThan">Menor que</SelectItem>
                        <SelectItem value="contains">Contiene</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder="Valor"
                      value={condition.value}
                      onChange={(e) => updateCondition(index, 'value', e.target.value)}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeCondition(index)}
                    disabled={conditions.length === 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addCondition}>
                <Plus className="mr-2 h-4 w-4" />
                Agregar Condición
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Acciones</CardTitle>
              <CardDescription>
                Define qué hacer cuando se cumplan las condiciones
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {actions.map((action, index) => (
                <div key={index} className="flex flex-col gap-2 p-4 border rounded-lg">
                  <div className="flex gap-2 items-start">
                    <div className="flex-1 grid grid-cols-3 gap-2">
                      <div className="flex flex-col gap-1">
                        <Select
                          value={action.type}
                          onValueChange={(value) => updateAction(index, 'type', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Tipo de Acción" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="setField">Modificar Campo</SelectItem>
                            <SelectItem value="calculateTax">Calcular Impuesto</SelectItem>
                            <SelectItem value="applyDiscount">Aplicar Descuento</SelectItem>
                            <SelectItem value="addNote">Agregar Nota</SelectItem>
                          </SelectContent>
                        </Select>
                        <span className="text-xs text-muted-foreground px-1">
                          {action.type === "setField" && "Cambia el valor de un campo específico."}
                          {action.type === "calculateTax" && "Calcula un impuesto sobre los items."}
                          {action.type === "applyDiscount" && "Aplica un descuento porcentual."}
                          {action.type === "addNote" && "Agrega texto a las notas de la factura."}
                        </span>
                      </div>

                      {action.type === "setField" ? (
                        <Select
                          value={action.field || ""}
                          onValueChange={(value) => updateAction(index, 'field', value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Campo a modificar" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="invoice.notes">Notas</SelectItem>
                            <SelectItem value="invoice.paymentMethod">Método de Pago</SelectItem>
                            <SelectItem value="invoice.dueDate">Fecha de Vencimiento</SelectItem>
                            <SelectItem value="invoice.customerName">Nombre Cliente</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <div className="flex items-center justify-center text-sm text-muted-foreground bg-muted/20 rounded border border-dashed">
                          No requiere campo
                        </div>
                      )}

                      <Input
                        placeholder={
                          action.type === "addNote" ? "Texto de la nota" :
                            action.type === "calculateTax" ? "Porcentaje (ej: 19)" :
                              action.type === "applyDiscount" ? "Porcentaje (ej: 10)" :
                                "Valor"
                        }
                        value={action.value || ""}
                        onChange={(e) => updateAction(index, 'value', e.target.value)}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeAction(index)}
                      disabled={actions.length === 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addAction}>
                <Plus className="mr-2 h-4 w-4" />
                Agregar Acción
              </Button>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" asChild>
              <Link href="/finances/invoices/rules">Cancelar</Link>
            </Button>
            <Button type="submit" disabled={updateRule.isPending}>
              {updateRule.isPending ? "Actualizando..." : "Actualizar Regla"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
