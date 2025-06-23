import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function WeeklyOverview() {
  // Sample data for weekly overview
  const weekData = [
    { name: "Mo", date: "27.11", overdue: 2, due: 3, progress: 5, completed: 4 },
    { name: "Di", date: "28.11", overdue: 1, due: 2, progress: 6, completed: 5 },
    { name: "Mi", date: "29.11", overdue: 1, due: 3, progress: 4, completed: 7 },
    { name: "Do", date: "30.11", overdue: 2, due: 1, progress: 5, completed: 3 },
    { name: "Fr", date: "01.12", overdue: 3, due: 2, progress: 6, completed: 6 },
    { name: "Sa", date: "02.12", overdue: 1, due: 1, progress: 2, completed: 2 },
    { name: "So", date: "03.12", overdue: 3, due: 3, progress: 8, completed: 3, isToday: true },
  ];

  return (
    <Card className="mt-8 shadow-sm border border-gray-200">
      <CardHeader className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Wochenübersicht</h3>
        <p className="text-sm text-gray-500">Arbeitsbelastung der letzten 7 Tage</p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-7 gap-4">
          {weekData.map((day) => (
            <div
              key={day.name}
              className={`text-center ${
                day.isToday ? "border-2 border-sunrise-blue rounded-lg p-2 bg-blue-50" : ""
              }`}
            >
              <div
                className={`text-xs font-medium mb-2 ${
                  day.isToday ? "text-sunrise-blue" : "text-gray-500"
                }`}
              >
                {day.name}
              </div>
              <div className="space-y-1">
                <div
                  className="w-full bg-status-overdue rounded flex items-center justify-center text-xs text-white font-medium"
                  style={{ height: `${Math.max(day.overdue * 8, 16)}px` }}
                >
                  {day.overdue}
                </div>
                <div
                  className="w-full bg-status-due rounded flex items-center justify-center text-xs text-white font-medium"
                  style={{ height: `${Math.max(day.due * 8, 16)}px` }}
                >
                  {day.due}
                </div>
                <div
                  className="w-full bg-status-progress rounded flex items-center justify-center text-xs text-white font-medium"
                  style={{ height: `${Math.max(day.progress * 8, 16)}px` }}
                >
                  {day.progress}
                </div>
                <div
                  className="w-full bg-status-disinfected rounded flex items-center justify-center text-xs text-white font-medium"
                  style={{ height: `${Math.max(day.completed * 8, 16)}px` }}
                >
                  {day.completed}
                </div>
              </div>
              <div
                className={`text-xs mt-2 ${
                  day.isToday ? "text-sunrise-blue font-medium" : "text-gray-500"
                }`}
              >
                {day.date}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center space-x-8 mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-status-overdue rounded"></div>
            <span className="text-sm text-gray-600">Überfällig</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-status-due rounded"></div>
            <span className="text-sm text-gray-600">Heute fällig</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-status-progress rounded"></div>
            <span className="text-sm text-gray-600">In Bearbeitung</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-status-disinfected rounded"></div>
            <span className="text-sm text-gray-600">Abgeschlossen</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
