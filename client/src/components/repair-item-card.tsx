import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { RepairItem } from "@shared/schema";
import { statusColors, statusLabels } from "@shared/schema";
import { cn } from "@/lib/utils";

interface RepairItemCardProps {
  item: RepairItem;
}

export default function RepairItemCard({ item }: RepairItemCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateStatusMutation = useMutation({
    mutationFn: async (newStatus: string) => {
      return await apiRequest("PATCH", `/api/repair-items/${item.id}`, {
        status: newStatus,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/repair-items"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/daily"] });
      toast({
        title: "Status aktualisiert",
        description: `RMA ${item.rmaNumber} wurde erfolgreich aktualisiert.`,
      });
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Status konnte nicht aktualisiert werden.",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string, dueDate?: Date | null) => {
    if (dueDate && new Date(dueDate) < new Date() && status !== 'completed' && status !== 'disinfected') {
      return "bg-status-overdue";
    }
    if (dueDate && new Date(dueDate).toDateString() === new Date().toDateString()) {
      return "bg-status-due";
    }
    return statusColors[status as keyof typeof statusColors] || "bg-gray-500";
  };

  const getStatusLabel = (status: string, dueDate?: Date | null) => {
    if (dueDate && new Date(dueDate) < new Date() && status !== 'completed' && status !== 'disinfected') {
      return "Überfällig";
    }
    if (dueDate && new Date(dueDate).toDateString() === new Date().toDateString()) {
      return "Heute fällig";
    }
    return statusLabels[status as keyof typeof statusLabels] || status;
  };

  const getDaysInfo = (dueDate?: Date | null, receivedDate?: Date | null) => {
    if (!dueDate) return "";
    
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return `${Math.abs(diffDays)} Tage`;
    } else if (diffDays === 0) {
      return "Heute";
    } else {
      return `${diffDays} Tage`;
    }
  };

  const getDaysColor = (dueDate?: Date | null) => {
    if (!dueDate) return "text-gray-600";
    
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return "text-red-600";
    if (diffDays === 0) return "text-orange-600";
    if (item.status === 'disinfected') return "text-status-disinfected";
    return "text-green-600";
  };

  const nextStatus = () => {
    switch (item.status) {
      case 'received':
        return 'in_progress';
      case 'in_progress':
        return 'disinfected';
      case 'waiting_parts':
        return 'in_progress';
      case 'disinfected':
        return 'shipped';
      default:
        return item.status;
    }
  };

  const canAdvanceStatus = item.status !== 'shipped' && item.status !== 'completed';

  return (
    <div 
      className="group border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200 cursor-pointer"
      onClick={() => canAdvanceStatus && updateStatusMutation.mutate(nextStatus())}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <Badge 
              className={cn(
                "text-white text-xs font-medium",
                getStatusColor(item.status, item.dueDate)
              )}
            >
              {getStatusLabel(item.status, item.dueDate)}
            </Badge>
            <span className="text-sm font-medium text-gray-900">{item.rmaNumber}</span>
          </div>
          <p className="text-sm text-gray-700 font-medium">{item.productModel}</p>
          <p className="text-xs text-gray-500">{item.issue}</p>
          <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
            <span>Kunde: {item.customerName}</span>
            <span>
              Eingegangen: {new Date(item.receivedDate).toLocaleDateString("de-DE")}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end space-y-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-gray-600"
            onClick={(e) => {
              e.stopPropagation();
              // TODO: Show detailed information
            }}
          >
            <Info className="w-4 h-4" />
          </Button>
          <span className={cn("text-xs font-medium", getDaysColor(item.dueDate))}>
            {item.status === 'disinfected' ? 'Versandbereit' : getDaysInfo(item.dueDate, item.receivedDate)}
          </span>
        </div>
      </div>
    </div>
  );
}
