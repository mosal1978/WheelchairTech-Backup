import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { RepairItem } from "@shared/schema";
import { orderTypeLabels, orderTypeColors, statusLabels } from "@shared/schema";
import { Clock, User, Wrench, Package, CheckCircle, AlertTriangle, Phone, Mail, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import RmaStatusUpdate from "./rma-status-update";

export default function SimpleDashboard() {
  const { data: repairItems = [], isLoading } = useQuery<RepairItem[]>({
    queryKey: ["/api/repair-items"],
  });
  
  const [selectedItem, setSelectedItem] = useState<RepairItem | null>(null);
  const [showStatusDialog, setShowStatusDialog] = useState(false);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'received':
        return <Package className="w-5 h-5 text-blue-500" />;
      case 'in_progress':
        return <Wrench className="w-5 h-5 text-green-500" />;
      case 'waiting_parts':
        return <Clock className="w-5 h-5 text-orange-500" />;
      case 'disinfected':
        return <CheckCircle className="w-5 h-5 text-blue-600" />;
      case 'shipped':
        return <Mail className="w-5 h-5 text-gray-600" />;
      default:
        return <Package className="w-5 h-5 text-gray-500" />;
    }
  };

  const getUrgencyColor = (item: RepairItem) => {
    if (item.dueDate && new Date(item.dueDate) < new Date()) {
      return "border-red-500 bg-red-50 shadow-red-200";
    }
    if (item.priority === "urgent") {
      return "border-orange-500 bg-orange-50 shadow-orange-200";
    }
    return "border-gray-200 bg-white shadow-gray-100";
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="text-xl text-gray-600">Lade Reparaturaufträge...</div>
      </div>
    );
  }

  // Gruppierung für bessere Übersicht
  const manualItems = repairItems.filter(item => item.productType === "manual");
  const powerItems = repairItems.filter(item => item.productType === "power");
  const empulseItems = repairItems.filter(item => item.productType === "empulse");

  return (
    <div className="space-y-8">
      {/* Schnelle Übersicht */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="shadow-lg border-l-4 border-l-blue-500 hover:shadow-xl transition-shadow">
          <CardHeader className="pb-2">
            <h3 className="text-xl font-bold text-blue-600 flex items-center">
              <Wrench className="w-6 h-6 mr-2" />
              Manuelle Rollstühle
            </h3>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-blue-600 mb-2">{manualItems.length}</div>
            <div className="text-base text-gray-700 font-medium">Max Techniker</div>
            <div className="text-sm text-gray-500 mt-1">
              {manualItems.reduce((sum, item) => sum + (item.estimatedHours || 0), 0)}h Arbeitszeit
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-l-4 border-l-purple-500 hover:shadow-xl transition-shadow">
          <CardHeader className="pb-2">
            <h3 className="text-xl font-bold text-purple-600 flex items-center">
              <Package className="w-6 h-6 mr-2" />
              Elektro-Rollstühle
            </h3>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-purple-600 mb-2">{powerItems.length}</div>
            <div className="text-base text-gray-700 font-medium">Power Team (2 Personen)</div>
            <div className="text-sm text-gray-500 mt-1">
              {powerItems.reduce((sum, item) => sum + (item.estimatedHours || 0), 0)}h Arbeitszeit
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-l-4 border-l-green-500 hover:shadow-xl transition-shadow">
          <CardHeader className="pb-2">
            <h3 className="text-xl font-bold text-green-600 flex items-center">
              <CheckCircle className="w-6 h-6 mr-2" />
              Empulse Produkte
            </h3>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-green-600 mb-2">{empulseItems.length}</div>
            <div className="text-base text-gray-700 font-medium">Max Techniker</div>
            <div className="text-sm text-gray-500 mt-1">
              {empulseItems.reduce((sum, item) => sum + (item.estimatedHours || 0), 0)}h Arbeitszeit
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alle Aufträge in großen, leicht verständlichen Karten */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center">
          <AlertTriangle className="w-6 h-6 mr-2 text-orange-500" />
          Alle Reparaturaufträge
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {repairItems.map((item) => (
            <Card 
              key={item.id} 
              className={`shadow-lg hover:shadow-xl transition-all duration-300 border-2 ${getUrgencyColor(item)} cursor-pointer`}
              onClick={() => {
                setSelectedItem(item);
                setShowStatusDialog(true);
              }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold text-gray-900">{item.rmaNumber}</div>
                  <Badge 
                    className={`${orderTypeColors[item.orderType as keyof typeof orderTypeColors]} text-white text-base px-4 py-2 font-bold`}
                  >
                    {orderTypeLabels[item.orderType as keyof typeof orderTypeLabels]}
                  </Badge>
                </div>
                <div className="mt-2 text-sm text-gray-600">
                  {item.productType === 'manual' && '🔧 Manuell'} 
                  {item.productType === 'power' && '⚡ Elektro'} 
                  {item.productType === 'empulse' && '💡 Empulse'}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Kunde und Produkt */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="font-bold text-xl text-gray-800">{item.customerName}</div>
                  <div className="text-gray-600 text-base font-medium">{item.productModel}</div>
                  {(item.customerPhone || item.customerEmail) && (
                    <div className="mt-2 text-sm text-gray-500">
                      {item.customerPhone && <div>📞 {item.customerPhone}</div>}
                      {item.customerEmail && <div>✉️ {item.customerEmail}</div>}
                    </div>
                  )}
                </div>

                {/* Status mit Icon */}
                <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-lg">
                  {getStatusIcon(item.status)}
                  <div className="flex-1">
                    <div className="font-bold text-lg text-gray-800">
                      {statusLabels[item.status as keyof typeof statusLabels]}
                    </div>
                    <div className="text-base text-gray-700 mt-1">{item.issue}</div>
                  </div>
                </div>

                {/* Arbeitszeit und Techniker */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{item.estimatedHours || 0}h</div>
                    <div className="text-sm text-gray-600 font-medium">Arbeitszeit</div>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <User className="w-6 h-6 mx-auto text-blue-600 mb-1" />
                    <div className="text-sm text-gray-600 font-medium">{item.assignedTechnician}</div>
                  </div>
                </div>

                {/* Fälligkeitsdatum */}
                {item.dueDate && (
                  <div className={`p-2 rounded text-center ${
                    new Date(item.dueDate) < new Date() 
                      ? "bg-red-100 text-red-700" 
                      : "bg-yellow-100 text-yellow-700"
                  }`}>
                    <Clock className="w-4 h-4 inline mr-1" />
                    {new Date(item.dueDate) < new Date() ? "ÜBERFÄLLIG" : "Fällig"}: {" "}
                    {new Date(item.dueDate).toLocaleDateString("de-DE")}
                  </div>
                )}

                {/* AZ Nummer */}
                {item.azReonNumber && (
                  <div className="text-center p-2 bg-gray-100 rounded font-mono text-sm">
                    AZ: {item.azReonNumber}
                  </div>
                )}

                {/* Schnellaktionen */}
                <div className="grid grid-cols-3 gap-2 pt-3">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-xs font-medium h-10"
                    onClick={(e) => {
                      e.stopPropagation();
                      item.customerPhone && window.open(`tel:${item.customerPhone}`);
                    }}
                    disabled={!item.customerPhone}
                  >
                    <Phone className="w-3 h-3 mr-1" />
                    Anruf
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-xs font-medium h-10"
                    onClick={(e) => {
                      e.stopPropagation();
                      item.customerEmail && window.open(`mailto:${item.customerEmail}?subject=RMA ${item.rmaNumber} - Status Update`);
                    }}
                    disabled={!item.customerEmail}
                  >
                    <Mail className="w-3 h-3 mr-1" />
                    E-Mail
                  </Button>
                  <Button 
                    variant="default" 
                    size="sm" 
                    className="text-xs font-medium h-10 bg-blue-600 hover:bg-blue-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedItem(item);
                      setShowStatusDialog(true);
                    }}
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Status
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Arbeitsbelastungs-Warnung */}
      {(() => {
        const totalHours = repairItems.reduce((sum, item) => sum + (item.estimatedHours || 0), 0);
        const overdueItems = repairItems.filter(item => item.dueDate && new Date(item.dueDate) < new Date()).length;
        
        if (totalHours > 30 || overdueItems > 2) {
          return (
            <Card className="shadow-lg border-l-4 border-l-red-500 bg-red-50">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <AlertTriangle className="w-8 h-8 text-red-600" />
                  <div>
                    <div className="text-xl font-bold text-red-800">Achtung: Hohe Arbeitsbelastung!</div>
                    <div className="text-red-700">
                      {totalHours}h Gesamtarbeitszeit | {overdueItems} überfällige Aufträge
                      <br />Sprechen Sie mit der Teamleitung über zusätzliche Hilfe.
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        }
        return null;
      })()}

      {/* Status Update Dialog */}
      <RmaStatusUpdate 
        item={selectedItem}
        open={showStatusDialog}
        onOpenChange={setShowStatusDialog}
      />
    </div>
  );
}