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

interface SimpleEntryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const simpleEntrySchema = z.object({
  rmaNumber: z.string().min(1, "RMA-Nummer erforderlich"),
  productType: z.enum(["manual", "power", "empulse"]),
  customerName: z.string().min(1, "Kundenname erforderlich"),
  customerPhone: z.string().min(1, "Telefon erforderlich"),
  issue: z.string().min(1, "Problem erforderlich"),
  estimatedHours: z.number().min(0.5).max(24).default(2),
});

type SimpleEntryForm = z.infer<typeof simpleEntrySchema>;

export default function SimpleEntryDialog({ open, onOpenChange }: SimpleEntryDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<SimpleEntryForm>({
    resolver: zodResolver(simpleEntrySchema),
    defaultValues: {
      productType: "manual",
      estimatedHours: 2,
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
        title: "RMA erfolgreich erstellt",
        description: `RMA X${form.getValues("rmaNumber")} wurde angelegt.`,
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

  const onSubmit = (data: SimpleEntryForm) => {
    const fullRmaNumber = `X${data.rmaNumber}`;
    
    // Auto-assign technician
    const assignedTechnician = data.productType === "power" ? "Techniker 1 (Power)" : "Techniker 3 (Manual/Empulse)";
    
    // Set due date to 7 days from now
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7);
    
    const insertData: InsertRepairItem = {
      rmaNumber: fullRmaNumber,
      orderType: "x", // Standard Garantie
      productType: data.productType,
      productModel: "Standard", // Wird später ergänzt
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerEmail: `${data.customerName.toLowerCase().replace(/\s+/g, '.')}@kunde.de`,
      issue: data.issue,
      priority: "normal",
      estimatedHours: data.estimatedHours,
      assignedTechnician,
      dueDate,
      status: "received",
    };
    
    createMutation.mutate(insertData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-gray-900">
            Neue RMA - Einfach
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            
            {/* RMA-Nummer */}
            <FormField
              control={form.control}
              name="rmaNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg font-semibold">RMA-Nummer *</FormLabel>
                  <FormControl>
                    <div className="flex items-center space-x-2">
                      <span className="bg-green-100 px-3 py-2 rounded border text-lg font-bold">X</span>
                      <Input 
                        placeholder="203456" 
                        className="text-lg h-12"
                        {...field} 
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Produkttyp */}
            <FormField
              control={form.control}
              name="productType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg font-semibold">Produkttyp *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-12 text-lg">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="manual" className="text-lg py-3">🔧 Manueller Rollstuhl</SelectItem>
                      <SelectItem value="power" className="text-lg py-3">⚡ Elektro-Rollstuhl</SelectItem>
                      <SelectItem value="empulse" className="text-lg py-3">💡 Empulse Produkt</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Kunde */}
            <FormField
              control={form.control}
              name="customerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg font-semibold">Kundenname *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Max Mustermann" 
                      className="text-lg h-12"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Telefon */}
            <FormField
              control={form.control}
              name="customerPhone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg font-semibold">Telefon *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="0721-12345" 
                      className="text-lg h-12"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Problem */}
            <FormField
              control={form.control}
              name="issue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg font-semibold">Problem *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Was ist defekt?"
                      className="min-h-[80px] text-lg"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Arbeitszeit */}
            <FormField
              control={form.control}
              name="estimatedHours"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-lg font-semibold">Geschätzte Arbeitszeit</FormLabel>
                  <Select onValueChange={(value) => field.onChange(parseFloat(value))} defaultValue={field.value?.toString()}>
                    <FormControl>
                      <SelectTrigger className="h-12 text-lg">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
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

            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={createMutation.isPending}
                className="h-12 px-6 text-lg"
              >
                Abbrechen
              </Button>
              <Button 
                type="submit" 
                disabled={createMutation.isPending}
                className="bg-green-600 hover:bg-green-700 h-12 px-8 text-lg font-semibold"
              >
                {createMutation.isPending ? "Erstelle..." : "RMA erstellen"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}