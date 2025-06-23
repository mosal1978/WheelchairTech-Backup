import { PlusCircle, CheckSquare, FileText, ShoppingCart, BarChart3, Settings, RefreshCw, Download } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import AddRmaDialog from "./add-rma-dialog";

export default function AdvancedQuickActions() {
  const [showAddRma, setShowAddRma] = useState(false);

  const quickActions = [
    {
      id: "new-rma",
      title: "Neue RMA",
      description: "Reparaturauftrag erstellen",
      icon: PlusCircle,
      color: "bg-blue-500",
      hoverColor: "hover:bg-blue-600",
      textColor: "text-blue-600",
      bgColor: "bg-blue-50",
      action: () => setShowAddRma(true)
    },
    {
      id: "bulk-update",
      title: "Bulk Status",
      description: "Mehrere Status ändern",
      icon: CheckSquare,
      color: "bg-green-500",
      hoverColor: "hover:bg-green-600",
      textColor: "text-green-600",
      bgColor: "bg-green-50",
      action: () => {
        // TODO: Implement bulk status update
      }
    },
    {
      id: "daily-report",
      title: "Tagesbericht",
      description: "Export generieren",
      icon: FileText,
      color: "bg-purple-500",
      hoverColor: "hover:bg-purple-600",
      textColor: "text-purple-600",
      bgColor: "bg-purple-50",
      action: () => {
        // TODO: Generate daily report
      }
    },
    {
      id: "order-parts",
      title: "Teile bestellen",
      description: "Ersatzteile anfordern",
      icon: ShoppingCart,
      color: "bg-orange-500",
      hoverColor: "hover:bg-orange-600",
      textColor: "text-orange-600",
      bgColor: "bg-orange-50",
      action: () => {
        // TODO: Open parts ordering system
      }
    },
    {
      id: "analytics",
      title: "Statistiken",
      description: "Detaillierte Auswertung",
      icon: BarChart3,
      color: "bg-indigo-500",
      hoverColor: "hover:bg-indigo-600",
      textColor: "text-indigo-600",
      bgColor: "bg-indigo-50",
      action: () => {
        // TODO: Open analytics dashboard
      }
    },
    {
      id: "settings",
      title: "Einstellungen",
      description: "System konfigurieren",
      icon: Settings,
      color: "bg-gray-500",
      hoverColor: "hover:bg-gray-600",
      textColor: "text-gray-600",
      bgColor: "bg-gray-50",
      action: () => {
        // TODO: Open settings
      }
    },
    {
      id: "sync",
      title: "Synchronisieren",
      description: "Daten aktualisieren",
      icon: RefreshCw,
      color: "bg-teal-500",
      hoverColor: "hover:bg-teal-600",
      textColor: "text-teal-600",
      bgColor: "bg-teal-50",
      action: () => {
        window.location.reload();
      }
    },
    {
      id: "export",
      title: "Daten Export",
      description: "Excel/CSV Download",
      icon: Download,
      color: "bg-red-500",
      hoverColor: "hover:bg-red-600",
      textColor: "text-red-600",
      bgColor: "bg-red-50",
      action: () => {
        // TODO: Export data
      }
    }
  ];

  return (
    <>
      <Card className="shadow-xl border-0 overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-gray-900 to-gray-800 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold">Schnellaktionen</h3>
              <p className="text-gray-300">Häufig verwendete Funktionen für das Service-Team</p>
            </div>
            <Badge className="bg-white/20 text-white">
              {quickActions.length} Aktionen
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Button
                  key={action.id}
                  variant="ghost"
                  className={`flex flex-col items-center p-6 h-auto ${action.bgColor} ${action.hoverColor} transition-all duration-300 hover:shadow-lg hover:scale-105 group`}
                  onClick={action.action}
                >
                  <div className={`w-12 h-12 ${action.color} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className={`text-sm font-semibold ${action.textColor} mb-1`}>
                    {action.title}
                  </span>
                  <span className="text-xs text-gray-500 text-center leading-tight">
                    {action.description}
                  </span>
                </Button>
              );
            })}
          </div>

          {/* Quick Stats */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="text-lg font-bold text-blue-600">12</div>
                <div className="text-xs text-gray-600">Heute erstellt</div>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="text-lg font-bold text-green-600">8</div>
                <div className="text-xs text-gray-600">Abgeschlossen</div>
              </div>
              <div className="p-3 bg-orange-50 rounded-lg">
                <div className="text-lg font-bold text-orange-600">94%</div>
                <div className="text-xs text-gray-600">Team-Effizienz</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <AddRmaDialog
        open={showAddRma}
        onOpenChange={setShowAddRma}
      />
    </>
  );
}