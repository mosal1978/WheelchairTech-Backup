import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";

export default function EnhancedWeeklyOverview() {
  // Enhanced sample data for weekly overview
  const weekData = [
    { 
      name: "Mo", 
      date: "18.12", 
      overdue: 2, 
      due: 3, 
      progress: 5, 
      completed: 4,
      total: 14,
      efficiency: 85,
      isToday: false 
    },
    { 
      name: "Di", 
      date: "19.12", 
      overdue: 1, 
      due: 2, 
      progress: 6, 
      completed: 5,
      total: 14,
      efficiency: 88,
      isToday: false 
    },
    { 
      name: "Mi", 
      date: "20.12", 
      overdue: 1, 
      due: 3, 
      progress: 4, 
      completed: 7,
      total: 15,
      efficiency: 92,
      isToday: false 
    },
    { 
      name: "Do", 
      date: "21.12", 
      overdue: 2, 
      due: 1, 
      progress: 5, 
      completed: 3,
      total: 11,
      efficiency: 78,
      isToday: false 
    },
    { 
      name: "Fr", 
      date: "22.12", 
      overdue: 3, 
      due: 2, 
      progress: 6, 
      completed: 6,
      total: 17,
      efficiency: 82,
      isToday: false 
    },
    { 
      name: "Sa", 
      date: "23.12", 
      overdue: 1, 
      due: 1, 
      progress: 2, 
      completed: 2,
      total: 6,
      efficiency: 75,
      isToday: true 
    },
    { 
      name: "So", 
      date: "24.12", 
      overdue: 0, 
      due: 0, 
      progress: 1, 
      completed: 0,
      total: 1,
      efficiency: 0,
      isToday: false 
    },
  ];

  const weeklyStats = {
    totalProcessed: weekData.reduce((sum, day) => sum + day.completed, 0),
    averageEfficiency: Math.round(weekData.reduce((sum, day) => sum + day.efficiency, 0) / weekData.length),
    totalOverdue: weekData.reduce((sum, day) => sum + day.overdue, 0),
    busyDay: weekData.reduce((prev, current) => prev.total > current.total ? prev : current)
  };

  return (
    <Card className="shadow-xl border-0 overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Calendar className="w-8 h-8" />
            <div>
              <h3 className="text-xl font-bold">Wochenübersicht</h3>
              <p className="text-indigo-100">Arbeitsbelastung der letzten 7 Tage</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-right">
            <div>
              <div className="text-2xl font-bold">{weeklyStats.totalProcessed}</div>
              <div className="text-xs text-indigo-100">Abgeschlossen</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{weeklyStats.averageEfficiency}%</div>
              <div className="text-xs text-indigo-100">Ø Effizienz</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{weeklyStats.totalOverdue}</div>
              <div className="text-xs text-indigo-100">Überfällig</div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        {/* Weekly Chart */}
        <div className="grid grid-cols-7 gap-4 mb-6">
          {weekData.map((day) => (
            <div
              key={day.name}
              className={`text-center p-4 rounded-lg transition-all duration-300 ${
                day.isToday 
                  ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg scale-105" 
                  : "bg-gray-50 hover:bg-gray-100"
              }`}
            >
              <div className={`text-sm font-bold mb-2 ${day.isToday ? "text-white" : "text-gray-600"}`}>
                {day.name}
              </div>
              
              {/* Status Bars */}
              <div className="space-y-1 mb-3">
                {day.overdue > 0 && (
                  <div
                    className="w-full bg-red-500 rounded flex items-center justify-center text-xs text-white font-medium"
                    style={{ height: `${Math.max(day.overdue * 6, 12)}px` }}
                  >
                    {day.overdue}
                  </div>
                )}
                {day.due > 0 && (
                  <div
                    className="w-full bg-orange-500 rounded flex items-center justify-center text-xs text-white font-medium"
                    style={{ height: `${Math.max(day.due * 6, 12)}px` }}
                  >
                    {day.due}
                  </div>
                )}
                {day.progress > 0 && (
                  <div
                    className="w-full bg-green-500 rounded flex items-center justify-center text-xs text-white font-medium"
                    style={{ height: `${Math.max(day.progress * 6, 12)}px` }}
                  >
                    {day.progress}
                  </div>
                )}
                {day.completed > 0 && (
                  <div
                    className="w-full bg-blue-600 rounded flex items-center justify-center text-xs text-white font-medium"
                    style={{ height: `${Math.max(day.completed * 6, 12)}px` }}
                  >
                    {day.completed}
                  </div>
                )}
              </div>

              <div className={`text-xs font-medium mb-1 ${day.isToday ? "text-white" : "text-gray-600"}`}>
                {day.date}
              </div>
              
              {/* Efficiency Badge */}
              <Badge 
                variant={day.efficiency >= 85 ? "default" : day.efficiency >= 70 ? "secondary" : "destructive"}
                className="text-xs"
              >
                {day.efficiency}%
              </Badge>
              
              {day.isToday && (
                <div className="mt-2 text-xs text-white font-medium">
                  HEUTE
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Legend and Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Legend */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Legende</h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-red-500 rounded"></div>
                <span className="text-sm text-gray-600">Überfällig</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-orange-500 rounded"></div>
                <span className="text-sm text-gray-600">Heute fällig</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span className="text-sm text-gray-600">In Bearbeitung</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-blue-600 rounded"></div>
                <span className="text-sm text-gray-600">Abgeschlossen</span>
              </div>
            </div>
          </div>

          {/* Weekly Insights */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Wöchentliche Einsichten</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Busyster Tag: {weeklyStats.busyDay.name} ({weeklyStats.busyDay.total} Reparaturen)</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                <span>Durchschnittliche Effizienz: {weeklyStats.averageEfficiency}%</span>
              </div>
              {weeklyStats.totalOverdue > 0 && (
                <div className="flex items-center space-x-2 text-sm">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <span>Überfällige Reparaturen diese Woche: {weeklyStats.totalOverdue}</span>
                </div>
              )}
            </div>

            {/* Weekly Progress */}
            <div className="mt-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Wochenfortschritt</span>
                <span className="text-sm font-bold text-gray-900">{weeklyStats.averageEfficiency}%</span>
              </div>
              <Progress value={weeklyStats.averageEfficiency} className="h-3" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}