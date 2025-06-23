import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { RepairItem } from "@shared/schema";
import { User, Clock, AlertTriangle } from "lucide-react";

export default function TechnicianWorkloadDisplay() {
  const { data: repairItems = [], isLoading } = useQuery<RepairItem[]>({
    queryKey: ["/api/repair-items"],
  });

  if (isLoading) return null;

  // Gruppe items by technician
  const technicianWorkload = repairItems
    .filter(item => item.status !== 'completed' && item.status !== 'shipped')
    .reduce((acc, item) => {
      const tech = item.assignedTechnician || 'Nicht zugewiesen';
      if (!acc[tech]) {
        acc[tech] = {
          items: [],
          totalHours: 0,
          urgentCount: 0
        };
      }
      acc[tech].items.push(item);
      acc[tech].totalHours += item.estimatedHours || 0;
      if (item.priority === 'urgent' || item.priority === 'high') {
        acc[tech].urgentCount++;
      }
      return acc;
    }, {} as Record<string, { items: RepairItem[], totalHours: number, urgentCount: number }>);

  const getWorkloadColor = (hours: number) => {
    if (hours >= 20) return "border-red-500 bg-red-50";
    if (hours >= 15) return "border-orange-500 bg-orange-50";
    if (hours >= 10) return "border-yellow-500 bg-yellow-50";
    return "border-green-500 bg-green-50";
  };

  const getWorkloadStatus = (hours: number) => {
    if (hours >= 20) return { label: "Überlastet", color: "bg-red-500" };
    if (hours >= 15) return { label: "Hoch", color: "bg-orange-500" };
    if (hours >= 10) return { label: "Normal", color: "bg-yellow-500" };
    return { label: "Verfügbar", color: "bg-green-500" };
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <h3 className="text-xl font-bold text-gray-800 flex items-center">
          <User className="w-6 h-6 mr-2 text-blue-600" />
          Techniker-Arbeitsbelastung
        </h3>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(technicianWorkload).map(([technician, workload]) => {
            const status = getWorkloadStatus(workload.totalHours);
            
            return (
              <Card key={technician} className={`border-2 ${getWorkloadColor(workload.totalHours)}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="font-bold text-lg text-gray-900">
                      {technician.replace(' (Power)', '').replace(' (Manual/Empulse)', '')}
                    </div>
                    <Badge className={`${status.color} text-white text-xs`}>
                      {status.label}
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Aufträge:</span>
                      <span className="font-semibold">{workload.items.length}</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        Stunden:
                      </span>
                      <span className="font-semibold text-lg">{workload.totalHours}h</span>
                    </div>
                    
                    {workload.urgentCount > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-red-600 flex items-center">
                          <AlertTriangle className="w-4 h-4 mr-1" />
                          Eilig:
                        </span>
                        <span className="font-semibold text-red-600">{workload.urgentCount}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-3 text-xs text-gray-500">
                    {technician.includes('Power') ? 'Elektro-Team' : 'Manual/Empulse-Team'}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        
        <div className="mt-6 text-sm text-gray-600 bg-blue-50 p-4 rounded-lg">
          <div className="font-medium text-blue-800 mb-2">Arbeitsbelastungs-Legende:</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded mr-2"></div>
              <span>Verfügbar (0-9h)</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-yellow-500 rounded mr-2"></div>
              <span>Normal (10-14h)</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-orange-500 rounded mr-2"></div>
              <span>Hoch (15-19h)</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-red-500 rounded mr-2"></div>
              <span>Überlastet (20h+)</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}