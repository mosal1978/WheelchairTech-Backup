import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { RepairItem } from "@shared/schema";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from "recharts";
import { TrendingUp, AlertCircle, Clock, Users } from "lucide-react";

const COLORS = {
  manual: "#3B82F6",
  power: "#8B5CF6", 
  empulse: "#10B981",
  overdue: "#EF4444",
  onTime: "#10B981",
  warning: "#F59E0B"
};

export default function ChartsView() {
  const { data: repairItems = [], isLoading } = useQuery<RepairItem[]>({
    queryKey: ["/api/repair-items"],
  });

  const chartData = useMemo(() => {
    // Produkttyp Verteilung
    const productTypeData = [
      { name: "Manuell", value: repairItems.filter(item => item.productType === "manual").length, color: COLORS.manual },
      { name: "Power", value: repairItems.filter(item => item.productType === "power").length, color: COLORS.power },
      { name: "Empulse", value: repairItems.filter(item => item.productType === "empulse").length, color: COLORS.empulse }
    ];

    // Arbeitszeiten pro Produkttyp
    const workloadData = [
      { 
        name: "Manuell", 
        stunden: repairItems.filter(item => item.productType === "manual").reduce((sum, item) => sum + (item.estimatedHours || 0), 0),
        anzahl: repairItems.filter(item => item.productType === "manual").length
      },
      { 
        name: "Power", 
        stunden: repairItems.filter(item => item.productType === "power").reduce((sum, item) => sum + (item.estimatedHours || 0), 0),
        anzahl: repairItems.filter(item => item.productType === "power").length
      },
      { 
        name: "Empulse", 
        stunden: repairItems.filter(item => item.productType === "empulse").reduce((sum, item) => sum + (item.estimatedHours || 0), 0),
        anzahl: repairItems.filter(item => item.productType === "empulse").length
      }
    ];

    // Status Verteilung
    const statusData = [
      { name: "Eingegangen", value: repairItems.filter(item => item.status === "received").length },
      { name: "In Arbeit", value: repairItems.filter(item => item.status === "in_progress").length },
      { name: "Warten", value: repairItems.filter(item => item.status === "waiting_parts").length },
      { name: "Desinfiziert", value: repairItems.filter(item => item.status === "disinfected").length },
      { name: "Versendet", value: repairItems.filter(item => item.status === "shipped").length }
    ];

    // Prognose der nächsten Wochen (simuliert)
    const forecastData = [
      { woche: "Diese Woche", eingänge: repairItems.length, abschlüsse: Math.floor(repairItems.length * 0.7) },
      { woche: "Nächste Woche", eingänge: Math.floor(repairItems.length * 1.2), abschlüsse: Math.floor(repairItems.length * 0.8) },
      { woche: "Woche +2", eingänge: Math.floor(repairItems.length * 1.1), abschlüsse: Math.floor(repairItems.length * 0.9) },
      { woche: "Woche +3", eingänge: Math.floor(repairItems.length * 0.9), abschlüsse: Math.floor(repairItems.length * 1.1) }
    ];

    return { productTypeData, workloadData, statusData, forecastData };
  }, [repairItems]);

  const stats = useMemo(() => {
    const totalHours = repairItems.reduce((sum, item) => sum + (item.estimatedHours || 0), 0);
    const overdueCount = repairItems.filter(item => 
      item.dueDate && new Date(item.dueDate) < new Date() && 
      item.status !== 'completed' && item.status !== 'shipped'
    ).length;
    const avgHoursPerRepair = totalHours / repairItems.length || 0;
    const criticalWorkload = totalHours > 40;
    
    return { totalHours, overdueCount, avgHoursPerRepair, criticalWorkload };
  }, [repairItems]);

  if (isLoading) {
    return <div className="text-center py-8">Lade Diagramme...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Wichtige Kennzahlen */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="shadow-lg">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{repairItems.length}</div>
            <div className="text-sm text-gray-600">Aktive Aufträge</div>
          </CardContent>
        </Card>
        
        <Card className="shadow-lg">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">{stats.totalHours}h</div>
            <div className="text-sm text-gray-600">Geschätzte Arbeitszeit</div>
          </CardContent>
        </Card>
        
        <Card className="shadow-lg">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{stats.avgHoursPerRepair.toFixed(1)}h</div>
            <div className="text-sm text-gray-600">Ø pro Auftrag</div>
          </CardContent>
        </Card>
        
        <Card className="shadow-lg">
          <CardContent className="p-4 text-center">
            <div className={`text-2xl font-bold ${stats.overdueCount > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {stats.overdueCount}
            </div>
            <div className="text-sm text-gray-600">Überfällige Aufträge</div>
          </CardContent>
        </Card>
      </div>

      {/* Arbeitsbelastung Warnung */}
      {stats.criticalWorkload && (
        <Card className="shadow-lg border-l-4 border-l-red-500 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-6 h-6 text-red-600" />
              <div>
                <div className="font-semibold text-red-800">Kritische Arbeitsbelastung!</div>
                <div className="text-sm text-red-700">
                  Mit {stats.totalHours}h geschätzter Arbeitszeit wird zusätzliche Unterstützung empfohlen.
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Hauptdiagramme */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Produkttyp Verteilung */}
        <Card className="shadow-lg">
          <CardHeader>
            <h3 className="text-lg font-semibold">Aufträge nach Produkttyp</h3>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData.productTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.productTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Arbeitsbelastung */}
        <Card className="shadow-lg">
          <CardHeader>
            <h3 className="text-lg font-semibold">Arbeitsbelastung (Stunden)</h3>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData.workloadData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [
                    `${value}${name === 'stunden' ? 'h' : ' Aufträge'}`, 
                    name === 'stunden' ? 'Arbeitszeit' : 'Anzahl'
                  ]} 
                />
                <Bar dataKey="stunden" fill={COLORS.manual} />
                <Bar dataKey="anzahl" fill={COLORS.power} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Status und Prognose */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Verteilung */}
        <Card className="shadow-lg">
          <CardHeader>
            <h3 className="text-lg font-semibold">Status Übersicht</h3>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData.statusData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={80} />
                <Tooltip />
                <Bar dataKey="value" fill={COLORS.empulse} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Prognose */}
        <Card className="shadow-lg">
          <CardHeader>
            <h3 className="text-lg font-semibold flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
              4-Wochen Prognose
            </h3>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData.forecastData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="woche" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="eingänge" stroke={COLORS.manual} strokeWidth={2} name="Neue Eingänge" />
                <Line type="monotone" dataKey="abschlüsse" stroke={COLORS.empulse} strokeWidth={2} name="Abschlüsse" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Team Kapazität */}
      <Card className="shadow-lg">
        <CardHeader>
          <h3 className="text-lg font-semibold flex items-center">
            <Users className="w-5 h-5 mr-2 text-purple-600" />
            Team Kapazität & Empfehlungen
          </h3>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-lg font-semibold text-blue-600">Max Techniker</div>
              <div className="text-sm text-gray-600">Manuell + Empulse</div>
              <div className="text-2xl font-bold text-blue-600 mt-2">
                {chartData.workloadData[0].stunden + chartData.workloadData[2].stunden}h
              </div>
              <Progress value={((chartData.workloadData[0].stunden + chartData.workloadData[2].stunden) / 40) * 100} className="mt-2" />
            </div>
            
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-lg font-semibold text-purple-600">Power Team</div>
              <div className="text-sm text-gray-600">2 Personen</div>
              <div className="text-2xl font-bold text-purple-600 mt-2">{chartData.workloadData[1].stunden}h</div>
              <Progress value={(chartData.workloadData[1].stunden / 80) * 100} className="mt-2" />
            </div>
            
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-lg font-semibold text-gray-600">Empfehlung</div>
              <div className="text-sm text-gray-600">Nächste Woche</div>
              <div className="text-sm font-medium text-gray-800 mt-2">
                {stats.criticalWorkload ? "Zusätzliche Hilfe erforderlich" : "Kapazität ausreichend"}
              </div>
              <Badge variant={stats.criticalWorkload ? "destructive" : "default"} className="mt-2">
                {stats.criticalWorkload ? "Kritisch" : "OK"}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}