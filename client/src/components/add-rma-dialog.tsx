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
      productType: defaultProductType || "manual",
      productModel: "",
      customerName: "",
      issue: "",
      status: "received",
      priority: "normal",
      notes: "",
      assignedTechnician: "Max Techniker",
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
    // Set due date to 7 days from now if not specified
    if (!data.dueDate) {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 7);
      data.dueDate = dueDate;
    }
    createRmaMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Neue RMA erstellen</DialogTitle>
          <DialogDescription>
            Erstellen Sie eine neue RMA für eine Reparatur.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="rmaNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>RMA Nummer</FormLabel>
                  <FormControl>
                    <Input placeholder="RMA-2023-1234" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="orderType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Auftragstyp</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value || "x"}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Auftragstyp wählen" />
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
              name="productType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Produkttyp</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Produkttyp wählen" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="manual">Manueller Rollstuhl</SelectItem>
                      <SelectItem value="power">Elektro-Rollstuhl</SelectItem>
                      <SelectItem value="empulse">Empulse Produkt</SelectItem>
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

            <FormField
              control={form.control}
              name="estimatedHours"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Geschätzte Arbeitszeit (Stunden)</FormLabel>
                  <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={field.value?.toString() || "2"}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Arbeitszeit wählen" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="0.5">0,5h (30 Min)</SelectItem>
                      <SelectItem value="1">1h</SelectItem>
                      <SelectItem value="2">2h</SelectItem>
                      <SelectItem value="3">3h</SelectItem>
                      <SelectItem value="4">4h</SelectItem>
                      <SelectItem value="6">6h</SelectItem>
                      <SelectItem value="8">8h</SelectItem>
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
                  <FormLabel>AZ Reon Nummer (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="AZ-2023-001" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notizen (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Zusätzliche Notizen..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Abbrechen
              </Button>
              <Button
                type="submit"
                disabled={createRmaMutation.isPending}
              >
                {createRmaMutation.isPending ? "Erstelle..." : "RMA erstellen"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
