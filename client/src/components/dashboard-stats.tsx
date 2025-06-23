import { TrendingUp, AlertTriangle, Clock, CheckCircle, Wrench, Sparkles, ArrowDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface DashboardStatsProps {
  stats?: {
    intake: number;
    completed: number;
    inProgress: number;
    disinfected: number;
  };
}

export default function DashboardStats({ stats }: DashboardStatsProps) {
  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse shadow-lg">
            <CardContent className="p-6">
              <div className="h-24 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const totalActive = stats.inProgress + stats.disinfected;
  const todayEfficiency = totalActive > 0 ? Math.round((stats.completed / (stats.completed + totalActive)) * 100) : 0;
  const overdue = Math.max(0, stats.inProgress - 12); // Einfache Berechnung für Demo

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Neue Eingänge */}
      <Card className="shadow-lg border-l-4 border-l-blue-500 hover:shadow-xl transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Heute Eingegangen</p>
              <p className="text-4xl font-bold text-blue-600 mt-1">{stats.intake}</p>
            </div>
            <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center">
              <ArrowDown className="text-blue-600 w-7 h-7" />
            </div>
          </div>
          <div className="flex items-center text-sm">
            <TrendingUp className="w-4 h-4 text-green-500 mr-2" />
            <span className="text-green-600 font-semibold">+12%</span>
            <span className="text-gray-500 ml-2">vs. gestern</span>
          </div>
          <Progress value={75} className="mt-3 h-2" />
        </CardContent>
      </Card>

      {/* In Bearbeitung */}
      <Card className="shadow-lg border-l-4 border-l-orange-500 hover:shadow-xl transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">In Bearbeitung</p>
              <p className="text-4xl font-bold text-orange-600 mt-1">{stats.inProgress}</p>
            </div>
            <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center">
              <Wrench className="text-orange-600 w-7 h-7" />
            </div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center">
              <AlertTriangle className="w-4 h-4 text-red-500 mr-2" />
              <span className="text-red-600 font-semibold">{overdue}</span>
              <span className="text-gray-500 ml-1">überfällig</span>
            </div>
            <div className="flex items-center">
              <Clock className="w-4 h-4 text-gray-400 mr-1" />
              <span className="text-gray-600">Ø 3.2 Tage</span>
            </div>
          </div>
          <Progress value={85} className="mt-3 h-2" />
        </CardContent>
      </Card>

      {/* Fertiggestellt */}
      <Card className="shadow-lg border-l-4 border-l-green-500 hover:shadow-xl transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Fertiggestellt</p>
              <p className="text-4xl font-bold text-green-600 mt-1">{stats.completed}</p>
            </div>
            <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="text-green-600 w-7 h-7" />
            </div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center">
              <TrendingUp className="w-4 h-4 text-green-500 mr-2" />
              <span className="text-green-600 font-semibold">+8%</span>
              <span className="text-gray-500 ml-1">vs. gestern</span>
            </div>
            <div className="text-gray-600 font-medium">{todayEfficiency}% Effizienz</div>
          </div>
          <Progress value={todayEfficiency} className="mt-3 h-2" />
        </CardContent>
      </Card>

      {/* Desinfiziert */}
      <Card className="shadow-lg border-l-4 border-l-blue-600 hover:shadow-xl transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Versandbereit</p>
              <p className="text-4xl font-bold text-blue-600 mt-1">{stats.disinfected}</p>
            </div>
            <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center">
              <Sparkles className="text-blue-600 w-7 h-7" />
            </div>
          </div>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center">
              <CheckCircle className="w-4 h-4 text-blue-600 mr-2" />
              <span className="text-blue-600 font-semibold">Desinfiziert</span>
            </div>
            <div className="text-gray-600">Bereit für Versand</div>
          </div>
          <Progress value={100} className="mt-3 h-2" />
        </CardContent>
      </Card>
    </div>
  );
}