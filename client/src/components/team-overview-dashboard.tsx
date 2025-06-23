import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { RepairItem } from "@shared/schema";
import { Clock, User, Wrench, AlertTriangle, CheckCircle, Package } from "lucide-react";
import { useState } from "react";
import RmaStatusUpdate from "@/components/rma-status-update";
import SimpleEntryDialog from "@/components/simple-entry-dialog";
import PrivacyIndicator from "@/components/privacy-indicator";

export default function TeamOverviewDashboard() {
  const [selectedItem, setSelectedItem] = useState<RepairItem | null>(null);
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [showEntryDialog, setShowEntryDialog] = useState(false);

  const { data: repairItems = [], isLoading } = useQuery<RepairItem[]>({
    queryKey: ["/api/repair-items"],
  });

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="text-2xl text-gray-600">Lade Team-Übersicht...</div>
      </div>
    );
  }

  // Gruppierung nach Techniker für Team-Übersicht
  const technicianGroups = repairItems
    .filter(item => item.status !== 'shipped' && item.status !== 'completed')
    .reduce((acc, item) => {
      const tech = item.assignedTechnician || 'Nicht zugewiesen';
      if (!acc[tech]) {
        acc[tech] = {
          items: [],
          todayWork: [],
          overdue: [],
          totalHours: 0
        };
      }
      
      acc[tech].items.push(item);
      acc[tech].totalHours += item.estimatedHours || 0;
      
      // Heute zu erledigen (in_progress)
      if (item.status === 'in_progress') {
        acc[tech].todayWork.push(item);
      }
      
      // Überfällig
      if (item.dueDate && new Date(item.dueDate) < new Date()) {
        acc[tech].overdue.push(item);
      }
      
      return acc;
    }, {} as Record<string, {
      items: RepairItem[];
      todayWork: RepairItem[];
      overdue: RepairItem[];
      totalHours: number;
    }>);

  const getWorkloadColor = (hours: number) => {
    if (hours >= 20) return "bg-red-500 text-white";
    if (hours >= 15) return "bg-orange-500 text-white";
    if (hours >= 10) return "bg-yellow-500 text-black";
    return "bg-green-500 text-white";
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'received': return <Package className="w-4 h-4 text-blue-500" />;
      case 'in_progress': return <Wrench className="w-4 h-4 text-green-500" />;
      case 'waiting_parts': return <Clock className="w-4 h-4 text-orange-500" />;
      case 'disinfected': return <CheckCircle className="w-4 h-4 text-blue-600" />;
      default: return <Package className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Team-Übersicht Header */}
      <div className="py-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg">
        <div className="flex items-center justify-between px-6">
          <div className="text-center flex-1">
            <h1 className="text-3xl font-bold mb-2">Team-Übersicht</h1>
            <p className="text-lg">Was ist heute zu tun? Wer hat Rückstand?</p>
          </div>
          <div className="flex items-center space-x-4">
            <PrivacyIndicator size="lg" />
            <Button
              onClick={() => setShowEntryDialog(true)}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 text-lg font-semibold shadow-lg"
            >
              + Neue RMA
            </Button>
          </div>
        </div>
      </div>

      {/* Techniker-Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Object.entries(technicianGroups).map(([technician, data]) => {
          const techNumber = technician.match(/\d+/)?.[0] || '?';
          const techType = technician.includes('Power') ? 'Power' : 'Manual/Empulse';
          
          return (
            <Card key={technician} className="shadow-lg border-2 hover:shadow-xl transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold ${getWorkloadColor(data.totalHours)}`}>
                      {techNumber}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Techniker {techNumber}</h3>
                      <p className="text-sm text-gray-600">{techType}</p>
                    </div>
                  </div>
                  <Badge className={`text-base px-3 py-1 ${getWorkloadColor(data.totalHours)}`}>
                    {data.totalHours}h
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Heute arbeiten */}
                <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-500">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-green-800 flex items-center">
                      <Wrench className="w-4 h-4 mr-2" />
                      Heute arbeiten
                    </h4>
                    <span className="bg-green-600 text-white px-2 py-1 rounded text-sm font-bold">
                      {data.todayWork.length}
                    </span>
                  </div>
                  {data.todayWork.length === 0 ? (
                    <p className="text-green-600 text-sm">Keine aktuellen Arbeiten</p>
                  ) : (
                    <div className="space-y-2">
                      {data.todayWork.slice(0, 3).map(item => (
                        <div 
                          key={item.id} 
                          className="bg-white p-2 rounded border cursor-pointer hover:bg-gray-50"
                          onClick={() => {
                            setSelectedItem(item);
                            setShowStatusDialog(true);
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-sm">{item.rmaNumber}</span>
                            <span className="text-xs text-gray-600">{item.estimatedHours}h</span>
                          </div>
                          <div className="text-xs text-gray-600 truncate">{item.customerName} - {item.productModel}</div>
                        </div>
                      ))}
                      {data.todayWork.length > 3 && (
                        <p className="text-xs text-green-600">... und {data.todayWork.length - 3} weitere</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Rückstand/Überfällig */}
                {data.overdue.length > 0 && (
                  <div className="bg-red-50 p-4 rounded-lg border-l-4 border-red-500">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-red-800 flex items-center">
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        Rückstand
                      </h4>
                      <span className="bg-red-600 text-white px-2 py-1 rounded text-sm font-bold">
                        {data.overdue.length}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {data.overdue.slice(0, 2).map(item => (
                        <div 
                          key={item.id} 
                          className="bg-white p-2 rounded border cursor-pointer hover:bg-gray-50"
                          onClick={() => {
                            setSelectedItem(item);
                            setShowStatusDialog(true);
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-sm text-red-700">{item.rmaNumber}</span>
                            <span className="text-xs text-red-600">Überfällig</span>
                          </div>
                          <div className="text-xs text-gray-600 truncate">{item.customerName} - {item.productModel}</div>
                        </div>
                      ))}
                      {data.overdue.length > 2 && (
                        <p className="text-xs text-red-600">... und {data.overdue.length - 2} weitere überfällig</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Alle Aufträge */}
                <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-blue-800 flex items-center">
                      <Package className="w-4 h-4 mr-2" />
                      Gesamter Bestand
                    </h4>
                    <span className="bg-blue-600 text-white px-2 py-1 rounded text-sm font-bold">
                      {data.items.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center">
                      <div className="font-bold text-blue-600">
                        {data.items.filter(i => i.status === 'received').length}
                      </div>
                      <div className="text-gray-600">Neu</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-orange-600">
                        {data.items.filter(i => i.status === 'waiting_parts').length}
                      </div>
                      <div className="text-gray-600">Warten</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-green-600">
                        {data.items.filter(i => i.status === 'disinfected').length}
                      </div>
                      <div className="text-gray-600">Fertig</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Gesamt-Statistiken */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="text-center">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">
              {repairItems.filter(i => i.status === 'received').length}
            </div>
            <div className="text-sm text-gray-600">Neue Eingänge</div>
          </CardContent>
        </Card>
        
        <Card className="text-center">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">
              {repairItems.filter(i => i.status === 'in_progress').length}
            </div>
            <div className="text-sm text-gray-600">In Bearbeitung</div>
          </CardContent>
        </Card>
        
        <Card className="text-center">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-600">
              {repairItems.filter(i => i.status === 'waiting_parts').length}
            </div>
            <div className="text-sm text-gray-600">Warten auf Teile</div>
          </CardContent>
        </Card>
        
        <Card className="text-center">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-red-600">
              {repairItems.filter(i => i.dueDate && new Date(i.dueDate) < new Date()).length}
            </div>
            <div className="text-sm text-gray-600">Überfällig</div>
          </CardContent>
        </Card>
      </div>

      <SimpleEntryDialog 
        open={showEntryDialog} 
        onOpenChange={setShowEntryDialog}
      />

      <RmaStatusUpdate
        item={selectedItem}
        open={showStatusDialog}
        onOpenChange={setShowStatusDialog}
      />
    </div>
  );
}