import { Info, Clock, AlertTriangle, CheckCircle, Wrench, Package, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { RepairItem } from "@shared/schema";
import { statusColors, statusLabels } from "@shared/schema";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface EnhancedRepairCardProps {
  item: RepairItem;
  size?: "compact" | "normal" | "detailed";
}

export default function EnhancedRepairCard({ item, size = "normal" }: EnhancedRepairCardProps) {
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'received':
        return <Package className="w-4 h-4" />;
      case 'in_progress':
        return <Wrench className="w-4 h-4" />;
      case 'waiting_parts':
        return <Clock className="w-4 h-4" />;
      case 'disinfected':
        return <CheckCircle className="w-4 h-4" />;
      case 'shipped':
        return <Truck className="w-4 h-4" />;
      default:
        return <Info className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return "border-l-red-500 bg-red-50";
      case 'high':
        return "border-l-orange-500 bg-orange-50";
      case 'normal':
        return "border-l-blue-500 bg-blue-50";
      case 'low':
        return "border-l-gray-500 bg-gray-50";
      default:
        return "border-l-gray-500 bg-gray-50";
    }
  };

  const getStatusColor = (status: string, dueDate?: Date | null) => {
    if (dueDate && new Date(dueDate) < new Date() && status !== 'completed' && status !== 'disinfected') {
      return "bg-red-500";
    }
    if (dueDate && new Date(dueDate).toDateString() === new Date().toDateString()) {
      return "bg-orange-500";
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

  const getDaysInfo = (dueDate?: Date | null) => {
    if (!dueDate) return "";
    
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return `${Math.abs(diffDays)} Tage überfällig`;
    } else if (diffDays === 0) {
      return "Heute fällig";
    } else {
      return `${diffDays} Tage verbleibend`;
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
    if (item.status === 'disinfected') return "text-blue-600";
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

  if (size === "compact") {
    return (
      <div 
        className={cn(
          "group border-l-4 rounded-lg p-3 hover:shadow-lg transition-all duration-300 cursor-pointer bg-white",
          getPriorityColor(item.priority)
        )}
        onClick={() => canAdvanceStatus && updateStatusMutation.mutate(nextStatus())}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Badge 
              className={cn(
                "text-white text-xs font-medium flex items-center gap-1",
                getStatusColor(item.status, item.dueDate)
              )}
            >
              {getStatusIcon(item.status)}
              {getStatusLabel(item.status, item.dueDate)}
            </Badge>
            <span className="text-sm font-bold text-gray-900">{item.rmaNumber}</span>
          </div>
          <span className={cn("text-xs font-medium", getDaysColor(item.dueDate))}>
            {item.status === 'disinfected' ? 'Versandbereit' : getDaysInfo(item.dueDate)}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={cn(
        "group border-l-4 rounded-lg p-5 hover:shadow-xl transition-all duration-300 cursor-pointer bg-white",
        getPriorityColor(item.priority)
      )}
      onClick={() => canAdvanceStatus && updateStatusMutation.mutate(nextStatus())}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <Badge 
            className={cn(
              "text-white text-xs font-medium flex items-center gap-2",
              getStatusColor(item.status, item.dueDate)
            )}
          >
            {getStatusIcon(item.status)}
            {getStatusLabel(item.status, item.dueDate)}
          </Badge>
          <span className="text-lg font-bold text-gray-900">{item.rmaNumber}</span>
          {item.priority === 'urgent' && (
            <Badge variant="destructive" className="animate-pulse">
              <AlertTriangle className="w-3 h-3 mr-1" />
              DRINGEND
            </Badge>
          )}
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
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
          </TooltipTrigger>
          <TooltipContent>
            <p>Details anzeigen</p>
          </TooltipContent>
        </Tooltip>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-base font-semibold text-gray-800">{item.productModel}</p>
          <span className={cn("text-sm font-bold", getDaysColor(item.dueDate))}>
            {item.status === 'disinfected' ? 'Versandbereit' : getDaysInfo(item.dueDate)}
          </span>
        </div>
        
        <p className="text-sm text-gray-600 line-clamp-2">{item.issue}</p>
        
        <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
          <div className="flex items-center space-x-4">
            <span>👤 {item.customerName}</span>
            <span>📅 {new Date(item.receivedDate).toLocaleDateString("de-DE")}</span>
          </div>
          {item.assignedTechnician && (
            <span className="font-medium">🔧 {item.assignedTechnician}</span>
          )}
        </div>
      </div>

      {canAdvanceStatus && (
        <div className="mt-3 pt-3 border-t border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity">
          <p className="text-xs text-gray-500 text-center">
            Klicken für nächsten Status: <span className="font-medium">{statusLabels[nextStatus() as keyof typeof statusLabels]}</span>
          </p>
        </div>
      )}
    </div>
  );
}