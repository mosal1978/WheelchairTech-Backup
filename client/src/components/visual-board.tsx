import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { RepairItem } from "@shared/schema";
import { statusLabels, orderTypeLabels, orderTypeColors } from "@shared/schema";
import { Clock, User, Wrench, Package, CheckCircle, AlertTriangle } from "lucide-react";

export default function VisualBoard() {
  const { data: repairItems = [], isLoading } = useQuery<RepairItem[]>({
    queryKey: ["/api/repair-items"],
  });

  const stats = useMemo(() => {
    const total = repairItems.length;
    const manual = repairItems.filter(item => item.productType === "manual").length;
    const power = repairItems.filter(item => item.productType === "power").length;
    const empulse = repairItems.filter(item => item.productType === "empulse").length;
    
    const totalHours = repairItems.reduce((sum, item) => sum + (item.estimatedHours || 0), 0);
    const overdueCount = repairItems.filter(item => 
      item.dueDate && new Date(item.dueDate) < new Date() && 
      item.status !== 'completed' && item.status !== 'shipped'
    ).length;
    
    return { total, manual, power, empulse, totalHours, overdueCount };
  }, [repairItems]);

  const getWorkloadColor = (hours: number) => {
    if (hours <= 2) return "bg-green-500";
    if (hours <= 4) return "bg-yellow-500";
    if (hours <= 6) return "bg-orange-500";
    return "bg-red-500";
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-32 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Übersichtskarten */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="shadow-lg border-l-4 border-l-blue-500">
          <CardHeader className="pb-3">
            <h3 className="text-lg font-semibold text-blue-600">Manuelle Rollstühle</h3>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600 mb-2">{stats.manual}</div>
            <div className="text-sm text-gray-600">von {stats.total} Gesamtaufträge</div>
            <Progress value={(stats.manual / stats.total) * 100} className="mt-3 h-2" />
          </CardContent>
        </Card>

        <Card className="shadow-lg border-l-4 border-l-purple-500">
          <CardHeader className="pb-3">
            <h3 className="text-lg font-semibold text-purple-600">Elektro-Rollstühle</h3>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600 mb-2">{stats.power}</div>
            <div className="text-sm text-gray-600">Power Team (2 Personen)</div>
            <Progress value={(stats.power / stats.total) * 100} className="mt-3 h-2" />
          </CardContent>
        </Card>

        <Card className="shadow-lg border-l-4 border-l-green-500">
          <CardHeader className="pb-3">
            <h3 className="text-lg font-semibold text-green-600">Empulse Produkte</h3>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 mb-2">{stats.empulse}</div>
            <div className="text-sm text-gray-600">Max Techniker (1 Person)</div>
            <Progress value={(stats.empulse / stats.total) * 100} className="mt-3 h-2" />
          </CardContent>
        </Card>
      </div>

      {/* Aufträge Visualisierung */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {repairItems.map((item) => (
          <Card 
            key={item.id} 
            className={`shadow-lg hover:shadow-xl transition-all duration-300 border-l-4 ${
              item.dueDate && new Date(item.dueDate) < new Date() 
                ? "border-l-red-500 bg-red-50" 
                : item.dueDate && new Date(item.dueDate).toDateString() === new Date().toDateString()
                ? "border-l-orange-500 bg-orange-50"
                : "border-l-gray-300 bg-white"
            }`}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="text-lg font-bold text-gray-900">{item.rmaNumber}</div>
                <Badge 
                  className={`${orderTypeColors[item.orderType as keyof typeof orderTypeColors]} text-white text-xs`}
                >
                  {orderTypeLabels[item.orderType as keyof typeof orderTypeLabels]}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              <div>
                <div className="font-semibold text-gray-800">{item.customerName}</div>
                <div className="text-sm text-gray-600">{item.productModel}</div>
              </div>

              <div className="flex items-center space-x-2 text-sm">
                {item.productType === "manual" && <Wrench className="w-4 h-4 text-blue-500" />}
                {item.productType === "power" && <Package className="w-4 h-4 text-purple-500" />}
                {item.productType === "empulse" && <CheckCircle className="w-4 h-4 text-green-500" />}
                <span className="text-gray-600">
                  {statusLabels[item.status as keyof typeof statusLabels]}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1 text-sm">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className={`font-medium ${getWorkloadColor(item.estimatedHours || 0)} text-white px-2 py-1 rounded text-xs`}>
                    {item.estimatedHours || 0}h
                  </span>
                </div>
                
                {item.dueDate && new Date(item.dueDate) < new Date() && (
                  <div className="flex items-center space-x-1 text-red-600">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-xs font-medium">ÜBERFÄLLIG</span>
                  </div>
                )}
              </div>

              {item.assignedTechnician && (
                <div className="flex items-center space-x-1 text-xs text-gray-500">
                  <User className="w-3 h-3" />
                  <span>{item.assignedTechnician}</span>
                </div>
              )}

              {item.azReonNumber && (
                <div className="text-xs text-gray-600 font-mono bg-gray-100 p-1 rounded">
                  AZ: {item.azReonNumber}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Arbeitsbelastung Warnung */}
      {stats.totalHours > 40 && (
        <Card className="shadow-lg border-l-4 border-l-red-500 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <div>
                <div className="font-semibold text-red-800">Hohe Arbeitsbelastung erkannt!</div>
                <div className="text-sm text-red-700">
                  Geschätzte Gesamtarbeitszeit: {stats.totalHours}h - Möglicherweise zusätzliche Unterstützung erforderlich
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}