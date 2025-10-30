import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertRepairItemSchema, type InsertRepairItem } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface AddRmaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultProductType?: string;
}

export default function AddRmaDialog({
  open,
  onOpenChange,
  defaultProductType,
}: AddRmaDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertRepairItem>({
    resolver: zodResolver(insertRepairItemSchema),
    defaultValues: {
      rmaNumber: "",
      orderType: "x",
      productType: defaultProductType || "manual",
      productModel: "",
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      issue: "",
      status: "received",
      priority: "normal",
      notes: "",
      assignedTechnician: "Max Techniker",
      estimatedHours: 2,
      azReonNumber: "",
    },
  });

  const createRmaMutation = useMutation({
    mutationFn: async (data: InsertRepairItem) => {
      return await apiRequest("POST", "/api/repair-items", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/repair-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/daily"] });
      toast({
        title: "RMA erstellt",
        description: "Die RMA wurde erfolgreich erstellt.",
      });
      onOpenChange(false);
      form.reset();
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "RMA konnte nicht erstellt werden.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertRepairItem) => {
    // Combine order type and RMA number
    const fullRmaNumber = `${(data.orderType || "X").toUpperCase()}${data.rmaNumber}`;
    
    // Set due date to 7 days from now if not specified
    if (!data.dueDate) {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 7);
      data.dueDate = dueDate;
    }

    // Auto-assign technician based on product type if not selected
    if (!data.assignedTechnician) {
      data.assignedTechnician = data.productType === "power" ? "Techniker 1 (Power)" : "Techniker 3 (Manual/Empulse)";
    }
    
    createRmaMutation.mutate({
      ...data,
      rmaNumber: fullRmaNumber
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900">🔧 Neue RMA anlegen</DialogTitle>
          <DialogDescription className="text-base text-gray-600">
            Reparaturauftrag für Rollstuhl erfassen. Alle Pflichtfelder (*) müssen ausgefüllt werden.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* RMA-Nummer mit Typ-Präfix */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="orderType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">Auftragstyp *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || "x"}>
                      <FormControl>
                        <SelectTrigger className="h-12 text-base">
                          <SelectValue placeholder="Typ wählen" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="x" className="text-base py-3">
                          <div className="flex items-center space-x-2">
                            <span className="bg-green-500 text-white px-2 py-1 rounded text-sm font-bold">X</span>
                            <span>Garantie</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="xq" className="text-base py-3">
                          <div className="flex items-center space-x-2">
                            <span className="bg-blue-500 text-white px-2 py-1 rounded text-sm font-bold">XQ</span>
                            <span>KV-Freigabe</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="xy" className="text-base py-3">
                          <div className="flex items-center space-x-2">
                            <span className="bg-purple-500 text-white px-2 py-1 rounded text-sm font-bold">XY</span>
                            <span>Kunde freigegeben</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="w" className="text-base py-3">
                          <div className="flex items-center space-x-2">
                            <span className="bg-orange-500 text-white px-2 py-1 rounded text-sm font-bold">W</span>
                            <span>Kulanz</span>
                          </div>
                        </SelectItem>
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
                    <FormLabel className="text-base font-semibold">RMA-Nummer *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="203456 (ohne Präfix)" 
                        className="h-12 text-base font-mono"
                        {...field} 
                      />
                    </FormControl>
                    <div className="text-sm text-gray-600 mt-1">
                      Vollständige RMA: {(form.watch("orderType") || "X").toUpperCase()}{field.value || "203456"}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Produktkategorie */}
            <FormField
              control={form.control}
              name="productType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">Produktkategorie *</FormLabel>
                  <Select onValueChange={(value) => {
                    field.onChange(value);
                    // Auto-assign technician based on product type and current workload
                    if (value === "power") {
                      form.setValue("assignedTechnician", "Techniker 1 (Power)");
                    } else {
                      form.setValue("assignedTechnician", "Techniker 3 (Manual/Empulse)");
                    }
                  }} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-12 text-base">
                        <SelectValue placeholder="Kategorie wählen" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="manual" className="text-base py-3">
                        <div className="flex items-center space-x-3">
                          <span className="text-xl">🔧</span>
                          <div>
                            <div className="font-medium">Manueller Rollstuhl</div>
                            <div className="text-sm text-gray-600">Team: Techniker 3 & 4</div>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem value="power" className="text-base py-3">
                        <div className="flex items-center space-x-3">
                          <span className="text-xl">⚡</span>
                          <div>
                            <div className="font-medium">Elektro-Rollstuhl</div>
                            <div className="text-sm text-gray-600">Team: Techniker 1 & 2</div>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem value="empulse" className="text-base py-3">
                        <div className="flex items-center space-x-3">
                          <span className="text-xl">💡</span>
                          <div>
                            <div className="font-medium">Empulse Produkt</div>
                            <div className="text-sm text-gray-600">Team: Techniker 3 & 4</div>
                          </div>
                        </div>
                      </SelectItem>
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
                  <FormLabel>Produktmodell</FormLabel>
                  <FormControl>
                    <Input placeholder="z.B. Nitrum Hybrid" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="customerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Kundenname</FormLabel>
                  <FormControl>
                    <Input placeholder="Max Mustermann" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="issue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Problem/Reparatur</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Beschreibung des Problems..."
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
                  <FormLabel>Priorität</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Priorität wählen" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="low">Niedrig</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="high">Hoch</SelectItem>
                      <SelectItem value="urgent">Dringend</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Arbeitszeit und Priorität */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="estimatedHours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">Geschätzte Arbeitszeit *</FormLabel>
                    <Select onValueChange={(value) => field.onChange(Number(value))} defaultValue={field.value?.toString() || "2"}>
                      <FormControl>
                        <SelectTrigger className="h-12 text-base">
                          <SelectValue placeholder="Zeit wählen" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="1">0,5h (30 Min) - Schnell</SelectItem>
                        <SelectItem value="1">1h - Klein</SelectItem>
                        <SelectItem value="2">2h - Standard</SelectItem>
                        <SelectItem value="3">3h - Mittel</SelectItem>
                        <SelectItem value="4">4h - Groß</SelectItem>
                        <SelectItem value="6">6h - Sehr groß</SelectItem>
                        <SelectItem value="8">8h - Ganztag</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">Dringlichkeit *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || "normal"}>
                      <FormControl>
                        <SelectTrigger className="h-12 text-base">
                          <SelectValue placeholder="Priorität" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">🟢 Niedrig - Zeit lassen</SelectItem>
                        <SelectItem value="normal">🟡 Normal - Standard</SelectItem>
                        <SelectItem value="high">🟠 Hoch - Bald erledigen</SelectItem>
                        <SelectItem value="urgent">🔴 Eilig - Sofort</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="azReonNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">AZ Reon Nummer</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="AZ-2024-001" 
                        className="h-12 text-base font-mono"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <div className="text-sm text-gray-600 mt-1">Optional</div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Notizen und Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">Interne Notizen</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Zusätzliche Informationen für das Team..."
                        className="min-h-[100px] text-base"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <div className="text-sm text-gray-600 mt-1">
                      Nur für interne Verwendung
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="assignedTechnician"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">Zugewiesener Techniker</FormLabel>
                    <FormControl>
                      <Select onValueChange={field.onChange} value={field.value || ""}>
                        <FormControl>
                          <SelectTrigger className="h-12 text-base">
                            <SelectValue placeholder="Techniker wählen" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {form.watch("productType") === "power" ? (
                            <>
                              <SelectItem value="Techniker 1 (Power)">Techniker 1 (Power Team)</SelectItem>
                              <SelectItem value="Techniker 2 (Power)">Techniker 2 (Power Team)</SelectItem>
                            </>
                          ) : (
                            <>
                              <SelectItem value="Techniker 3 (Manual/Empulse)">Techniker 3 (Manual/Empulse)</SelectItem>
                              <SelectItem value="Techniker 4 (Manual/Empulse)">Techniker 4 (Manual/Empulse)</SelectItem>
                            </>
                          )}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <div className="text-sm text-gray-600 mt-1">
                      Wählen Sie den verfügbaren Techniker
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-between items-center space-x-4 pt-6 border-t">
              <div className="text-sm text-gray-600">
                * Pflichtfelder müssen ausgefüllt werden
              </div>
              <div className="flex space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={createRmaMutation.isPending}
                  className="h-12 px-6 text-base"
                >
                  Abbrechen
                </Button>
                <Button 
                  type="submit" 
                  disabled={createRmaMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 h-12 px-8 text-base font-semibold"
                >
                  {createRmaMutation.isPending ? "⏳ Wird erstellt..." : "✅ RMA erstellen"}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
