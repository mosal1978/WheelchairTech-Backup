import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { InsertRepairItem } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface QuickEntryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const quickEntrySchema = z.object({
  rmaNumber: z.string().min(1, "RMA-Nummer ist erforderlich"),
  orderType: z.string().min(1, "Auftragstyp ist erforderlich"),
  productType: z.enum(["manual", "power", "empulse"]),
  productModel: z.string().min(1, "Produktmodell ist erforderlich"),
  customerName: z.string().min(1, "Kundenname ist erforderlich"),
  customerPhone: z.string().min(1, "Telefonnummer ist erforderlich"),
  issue: z.string().min(1, "Problem-Beschreibung ist erforderlich"),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
  estimatedHours: z.number().min(0.5).max(24).default(2),
  assignedTechnician: z.string().optional(),
});

type QuickEntryForm = z.infer<typeof quickEntrySchema>;

export default function QuickEntryDialog({ open, onOpenChange }: QuickEntryDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<QuickEntryForm>({
    resolver: zodResolver(quickEntrySchema),
    defaultValues: {
      rmaNumber: "",
      orderType: "x",
      productType: "manual",
      productModel: "",
      customerName: "",
      customerPhone: "",
      issue: "",
      priority: "normal",
      estimatedHours: 2,
      assignedTechnician: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertRepairItem) => {
      const response = await apiRequest("/api/repair-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/repair-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/daily"] });
      toast({
        title: "✅ RMA erfolgreich erstellt",
        description: `RMA ${form.getValues("orderType").toUpperCase()}${form.getValues("rmaNumber")} wurde angelegt.`,
      });
      onOpenChange(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "❌ Fehler",
        description: "RMA konnte nicht erstellt werden.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: QuickEntryForm) => {
    const fullRmaNumber = `${data.orderType.toUpperCase()}${data.rmaNumber}`;
    
    // Auto-assign technician
    const assignedTechnician = data.assignedTechnician || 
      (data.productType === "power" ? "Techniker 1 (Power)" : "Techniker 3 (Manual/Empulse)");
    
    // Set due date to 7 days from now
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7);
    
    const insertData: InsertRepairItem = {
      rmaNumber: fullRmaNumber,
      orderType: data.orderType,
      productType: data.productType,
      productModel: data.productModel,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerEmail: `${data.customerName.toLowerCase().replace(/\s+/g, '.')}@example.com`, // Fallback
      issue: data.issue,
      priority: data.priority,
      estimatedHours: data.estimatedHours,
      assignedTechnician,
      dueDate,
      status: "received",
    };
    
    createMutation.mutate(insertData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto" aria-describedby="quick-entry-description">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-900">
            🚀 Schnelle RMA-Eingabe
          </DialogTitle>
          <p id="quick-entry-description" className="sr-only">Formular für schnelle RMA-Erfassung mit allen wichtigen Feldern</p>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* RMA-Nummer und Typ */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="orderType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Typ *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="x">X - Garantie</SelectItem>
                        <SelectItem value="xq">XQ - KV-Freigabe</SelectItem>
                        <SelectItem value="xy">XY - Kunde freigegeben</SelectItem>
                        <SelectItem value="w">W - Kulanz</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="rmaNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>RMA-Nummer *</FormLabel>
                    <FormControl>
                      <Input placeholder="203456" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Produkt */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="productType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Produktkategorie *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="manual">🔧 Manuell</SelectItem>
                        <SelectItem value="power">⚡ Elektro</SelectItem>
                        <SelectItem value="empulse">💡 Empulse</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="productModel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Produktmodell *</FormLabel>
                    <FormControl>
                      <Input placeholder="Q700 M Sedeo Pro" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Kunde */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="customerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kundenname *</FormLabel>
                    <FormControl>
                      <Input placeholder="Max Mustermann" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="customerPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telefon *</FormLabel>
                    <FormControl>
                      <Input placeholder="0721-12345" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Problem und Details */}
            <FormField
              control={form.control}
              name="issue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Problem-Beschreibung *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Was ist defekt? Was muss repariert werden?"
                      className="min-h-[60px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Priorität und Arbeitszeit */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priorität</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">🔵 Niedrig</SelectItem>
                        <SelectItem value="normal">🟢 Normal</SelectItem>
                        <SelectItem value="high">🟠 Hoch</SelectItem>
                        <SelectItem value="urgent">🔴 Eilig</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="estimatedHours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Geschätzte Arbeitszeit (h)</FormLabel>
                    <Select onValueChange={(value) => field.onChange(parseFloat(value))} defaultValue={field.value?.toString()}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="0.5">0,5 Stunden</SelectItem>
                        <SelectItem value="1">1 Stunde</SelectItem>
                        <SelectItem value="2">2 Stunden</SelectItem>
                        <SelectItem value="3">3 Stunden</SelectItem>
                        <SelectItem value="4">4 Stunden</SelectItem>
                        <SelectItem value="6">6 Stunden</SelectItem>
                        <SelectItem value="8">8 Stunden</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Techniker */}
            <FormField
              control={form.control}
              name="assignedTechnician"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Zugewiesener Techniker</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Automatisch basierend auf Produkttyp" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {form.watch("productType") === "power" ? (
                        <>
                          <SelectItem value="Techniker 1 (Power)">Techniker 1 (Power)</SelectItem>
                          <SelectItem value="Techniker 2 (Power)">Techniker 2 (Power)</SelectItem>
                        </>
                      ) : (
                        <>
                          <SelectItem value="Techniker 3 (Manual/Empulse)">Techniker 3 (Manual/Empulse)</SelectItem>
                          <SelectItem value="Techniker 4 (Manual/Empulse)">Techniker 4 (Manual/Empulse)</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={createMutation.isPending}
              >
                Abbrechen
              </Button>
              <Button 
                type="submit" 
                disabled={createMutation.isPending}
                className="bg-green-600 hover:bg-green-700"
              >
                {createMutation.isPending ? "⏳ Erstelle..." : "🚀 Schnell erstellen"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}