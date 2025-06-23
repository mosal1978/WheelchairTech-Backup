import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { RepairItem } from "@shared/schema";
import { statusLabels, statusColors } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, Clock, Wrench, Package, Mail, Phone } from "lucide-react";

interface RmaStatusUpdateProps {
  item: RepairItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const statusFlow = [
  { status: "received", label: "Empfangen", icon: Package, color: "bg-blue-500" },
  { status: "in_progress", label: "In Bearbeitung", icon: Wrench, color: "bg-green-500" },
  { status: "waiting_parts", label: "Warte auf Teile", icon: Clock, color: "bg-orange-500" },
  { status: "disinfected", label: "Desinfiziert", icon: CheckCircle, color: "bg-blue-600" },
  { status: "completed", label: "Fertig", icon: CheckCircle, color: "bg-green-600" },
  { status: "shipped", label: "Versendet", icon: Mail, color: "bg-gray-700" }
];

export default function RmaStatusUpdate({ item, open, onOpenChange }: RmaStatusUpdateProps) {
  const [selectedStatus, setSelectedStatus] = useState<string>(item?.status || "received");
  const [notes, setNotes] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async (data: { status: string; notes?: string }) => {
      if (!item) throw new Error("Kein Item ausgewählt");
      
      const response = await apiRequest({
        url: `/api/repair-items/${item.id}`,
        method: "PATCH",
        body: {
          status: data.status,
          notes: data.notes ? `${item.notes || ""}\n[${new Date().toLocaleString('de-DE')}] ${data.notes}` : item.notes,
          completedDate: data.status === "completed" ? new Date().toISOString() : item.completedDate
        }
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/repair-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/daily"] });
      toast({
        title: "Status aktualisiert",
        description: `RMA ${item?.rmaNumber} wurde auf "${statusLabels[selectedStatus as keyof typeof statusLabels]}" gesetzt.`,
      });
      onOpenChange(false);
      setNotes("");
    },
    onError: (error: any) => {
      toast({
        title: "Fehler",
        description: error.message || "Status konnte nicht aktualisiert werden",
        variant: "destructive",
      });
    }
  });

  const handleStatusUpdate = () => {
    updateMutation.mutate({
      status: selectedStatus,
      notes: notes.trim() || undefined
    });
  };

  if (!item) return null;

  const currentStatusIndex = statusFlow.findIndex(s => s.status === item.status);
  const selectedStatusIndex = statusFlow.findIndex(s => s.status === selectedStatus);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center">
            <Wrench className="w-6 h-6 mr-2 text-blue-600" />
            Status Update: {item.rmaNumber}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Aktueller Auftrag */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="font-bold text-lg">{item.customerName}</div>
                <div className="text-gray-600">{item.productModel}</div>
                <div className="text-sm text-gray-500 mt-1">{item.issue}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-600">Techniker</div>
                <div className="font-medium">{item.assignedTechnician}</div>
                <div className="text-sm text-gray-600 mt-2">Arbeitszeit</div>
                <div className="font-medium">{item.estimatedHours}h geschätzt</div>
              </div>
            </div>
          </div>

          {/* Status-Workflow */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Neuen Status wählen:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {statusFlow.map((status, index) => {
                const isSelected = selectedStatus === status.status;
                const isCurrent = item.status === status.status;
                const isPossible = index >= currentStatusIndex; // Kann nur vorwärts gehen
                const IconComponent = status.icon;
                
                return (
                  <button
                    key={status.status}
                    onClick={() => isPossible && setSelectedStatus(status.status)}
                    disabled={!isPossible}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      isSelected 
                        ? `${status.color} text-white border-transparent shadow-lg transform scale-105`
                        : isPossible
                          ? "border-gray-200 hover:border-gray-300 hover:shadow-md"
                          : "border-gray-100 bg-gray-50 cursor-not-allowed opacity-50"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <IconComponent className={`w-6 h-6 ${isSelected ? "text-white" : "text-gray-600"}`} />
                      <div className="text-left">
                        <div className={`font-medium ${isSelected ? "text-white" : "text-gray-900"}`}>
                          {status.label}
                        </div>
                        {isCurrent && (
                          <div className="text-xs text-blue-600 font-bold">AKTUELL</div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notiz hinzufügen */}
          <div className="space-y-2">
            <label className="text-base font-semibold">Notiz hinzufügen (optional):</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Was wurde gemacht? Probleme? Nächste Schritte?"
              className="min-h-[100px] text-base"
            />
            <div className="text-sm text-gray-600">
              Wird automatisch mit Datum und Zeit gespeichert
            </div>
          </div>

          {/* Kundeninfo */}
          <div className="flex items-center justify-between bg-blue-50 p-3 rounded-lg">
            <div className="text-sm text-gray-700">
              <strong>Kunde kontaktieren:</strong>
            </div>
            <div className="flex space-x-2">
              {item.customerPhone && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(`tel:${item.customerPhone}`)}
                >
                  <Phone className="w-4 h-4 mr-1" />
                  Anrufen
                </Button>
              )}
              {item.customerEmail && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(`mailto:${item.customerEmail}?subject=RMA ${item.rmaNumber} - Status Update`)}
                >
                  <Mail className="w-4 h-4 mr-1" />
                  E-Mail
                </Button>
              )}
            </div>
          </div>

          {/* Aktionen */}
          <div className="flex justify-between items-center pt-4 border-t">
            <div className="text-sm text-gray-600">
              {selectedStatus !== item.status && (
                <span className="text-green-600 font-medium">
                  Status wird geändert zu: {statusLabels[selectedStatus as keyof typeof statusLabels]}
                </span>
              )}
            </div>
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={updateMutation.isPending}
              >
                Abbrechen
              </Button>
              <Button
                onClick={handleStatusUpdate}
                disabled={updateMutation.isPending || selectedStatus === item.status}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {updateMutation.isPending ? "Wird gespeichert..." : "Status aktualisieren"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}