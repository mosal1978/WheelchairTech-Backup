import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { RepairItem } from "@shared/schema";
import { statusLabels, productTypeLabels } from "@shared/schema";
import EnhancedRepairCard from "./enhanced-repair-card";
import { Package, Wrench, Clock, CheckCircle, Truck } from "lucide-react";

const WORKFLOW_COLUMNS = [
  {
    id: "received",
    title: "Eingegangen",
    icon: Package,
    color: "bg-blue-500",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200"
  },
  {
    id: "in_progress", 
    title: "In Bearbeitung",
    icon: Wrench,
    color: "bg-green-500",
    bgColor: "bg-green-50",
    borderColor: "border-green-200"
  },
  {
    id: "waiting_parts",
    title: "Warten auf Teile",
    icon: Clock,
    color: "bg-orange-500", 
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200"
  },
  {
    id: "disinfected",
    title: "Desinfiziert",
    icon: CheckCircle,
    color: "bg-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200"
  },
  {
    id: "shipped",
    title: "Versendet",
    icon: Truck,
    color: "bg-gray-600",
    bgColor: "bg-gray-50", 
    borderColor: "border-gray-200"
  }
];

interface InteractiveWorkflowBoardProps {
  productType?: "manual" | "power" | "empulse" | "all";
}

export default function InteractiveWorkflowBoard({ productType = "all" }: InteractiveWorkflowBoardProps) {
  const { data: repairItems = [], isLoading } = useQuery<RepairItem[]>({
    queryKey: ["/api/repair-items"],
  });

  const filteredItems = useMemo(() => {
    if (productType === "all") return repairItems;
    return repairItems.filter(item => item.productType === productType);
  }, [repairItems, productType]);

  const groupedItems = useMemo(() => {
    const groups: Record<string, RepairItem[]> = {
      received: [],
      in_progress: [],
      waiting_parts: [],
      disinfected: [],
      shipped: []
    };

    filteredItems.forEach(item => {
      if (groups[item.status]) {
        groups[item.status].push(item);
      }
    });

    // Sort items by priority and due date within each group
    Object.keys(groups).forEach(status => {
      groups[status].sort((a, b) => {
        // Priority sorting
        const priorityOrder = { urgent: 0, high: 1, normal: 2, low: 3 };
        const aPriority = priorityOrder[a.priority as keyof typeof priorityOrder] ?? 2;
        const bPriority = priorityOrder[b.priority as keyof typeof priorityOrder] ?? 2;
        
        if (aPriority !== bPriority) {
          return aPriority - bPriority;
        }
        
        // Due date sorting
        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        
        return 0;
      });
    });

    return groups;
  }, [filteredItems]);

  const getOverdueCount = (items: RepairItem[]) => {
    return items.filter(item => 
      item.dueDate && 
      new Date(item.dueDate) < new Date() && 
      item.status !== 'completed' && 
      item.status !== 'shipped'
    ).length;
  };

  if (isLoading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="text-lg text-gray-500">Lade Workflow-Board...</div>
      </div>
    );
  }

  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="pb-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900">
              {productType === "all" ? "Gesamt-Workflow" : productTypeLabels[productType as keyof typeof productTypeLabels]}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Interaktives Workflow-Board • {filteredItems.length} aktive Reparaturen
            </p>
          </div>
          <div className="flex items-center space-x-2">
            {Object.entries(groupedItems).map(([status, items]) => {
              const overdueCount = getOverdueCount(items);
              return (
                <div key={status} className="text-center">
                  <div className="text-lg font-bold text-gray-900">{items.length}</div>
                  <div className="text-xs text-gray-500">{statusLabels[status as keyof typeof statusLabels]}</div>
                  {overdueCount > 0 && (
                    <Badge variant="destructive" className="text-xs mt-1">
                      {overdueCount} überfällig
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {WORKFLOW_COLUMNS.map((column) => {
            const items = groupedItems[column.id] || [];
            const overdueCount = getOverdueCount(items);
            const Icon = column.icon;

            return (
              <div key={column.id} className="min-h-96">
                <div className={`p-4 rounded-t-lg ${column.bgColor} ${column.borderColor} border-b-2`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className={`w-8 h-8 ${column.color} rounded-lg flex items-center justify-center`}>
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                      <h4 className="font-semibold text-gray-900">{column.title}</h4>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {items.length}
                    </Badge>
                  </div>
                  {overdueCount > 0 && (
                    <Badge variant="destructive" className="text-xs">
                      {overdueCount} überfällig
                    </Badge>
                  )}
                </div>

                <ScrollArea className={`h-96 ${column.bgColor} rounded-b-lg border-l border-r border-b ${column.borderColor}`}>
                  <div className="p-4 space-y-3">
                    {items.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Icon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Keine Einträge</p>
                      </div>
                    ) : (
                      items.map((item) => (
                        <EnhancedRepairCard 
                          key={item.id} 
                          item={item} 
                          size="compact" 
                        />
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}