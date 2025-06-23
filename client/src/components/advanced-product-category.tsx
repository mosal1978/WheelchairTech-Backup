import { Plus, Accessibility, Battery, Zap, TrendingUp, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { RepairItem } from "@shared/schema";
import EnhancedRepairCard from "./enhanced-repair-card";
import AddRmaDialog from "./add-rma-dialog";
import { useState, useMemo } from "react";

interface AdvancedProductCategoryProps {
  type: string;
  title: string;
  icon: string;
  items: RepairItem[];
  iconColor: string;
  bgColor: string;
}

export default function AdvancedProductCategory({
  type,
  title,
  icon,
  items,
  iconColor,
  bgColor,
}: AdvancedProductCategoryProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);

  const stats = useMemo(() => {
    const total = items.length;
    const inProgress = items.filter(item => item.status === 'in_progress').length;
    const waitingParts = items.filter(item => item.status === 'waiting_parts').length;
    const disinfected = items.filter(item => item.status === 'disinfected').length;
    const overdue = items.filter(item => 
      item.dueDate && 
      new Date(item.dueDate) < new Date() && 
      item.status !== 'completed' && 
      item.status !== 'shipped'
    ).length;
    const urgent = items.filter(item => item.priority === 'urgent').length;
    
    const progressPercentage = total > 0 ? Math.round(((inProgress + disinfected) / total) * 100) : 0;
    
    return {
      total,
      inProgress,
      waitingParts,
      disinfected,
      overdue,
      urgent,
      progressPercentage
    };
  }, [items]);

  const getIcon = () => {
    switch (icon) {
      case "wheelchair":
        return <Accessibility className={iconColor} />;
      case "battery-full":
        return <Battery className={iconColor} />;
      case "bolt":
        return <Zap className={iconColor} />;
      default:
        return <Accessibility className={iconColor} />;
    }
  };

  const getCategoryGradient = () => {
    switch (type) {
      case "manual":
        return "bg-gradient-to-br from-blue-500 to-blue-600";
      case "power":
        return "bg-gradient-to-br from-purple-500 to-purple-600";
      case "empulse":
        return "bg-gradient-to-br from-green-500 to-green-600";
      default:
        return "bg-gradient-to-br from-gray-500 to-gray-600";
    }
  };

  return (
    <>
      <Card className="shadow-xl border-0 overflow-hidden hover:shadow-2xl transition-all duration-300">
        <CardHeader className={`p-0 ${getCategoryGradient()} text-white relative overflow-hidden`}>
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  {getIcon()}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{title}</h3>
                  <p className="text-white/80 text-sm">
                    {stats.total} aktive Reparaturen
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAddDialog(true)}
                className="text-white hover:bg-white/20 backdrop-blur-sm border border-white/30"
              >
                <Plus className="w-4 h-4 mr-2" />
                Neue RMA
              </Button>
            </div>

            {/* Statistics Row */}
            <div className="grid grid-cols-4 gap-4 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{stats.inProgress}</div>
                <div className="text-xs text-white/80">In Arbeit</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{stats.waitingParts}</div>
                <div className="text-xs text-white/80">Warten</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{stats.disinfected}</div>
                <div className="text-xs text-white/80">Fertig</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{stats.overdue}</div>
                <div className="text-xs text-white/80">Überfällig</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-white/90">Bearbeitungsfortschritt</span>
                <span className="text-sm font-bold text-white">{stats.progressPercentage}%</span>
              </div>
              <Progress 
                value={stats.progressPercentage} 
                className="h-2 bg-white/20" 
              />
            </div>

            {/* Alert Badges */}
            <div className="flex items-center space-x-2 mt-4">
              {stats.urgent > 0 && (
                <Badge className="bg-red-500/90 text-white animate-pulse">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  {stats.urgent} Dringend
                </Badge>
              )}
              {stats.overdue > 0 && (
                <Badge className="bg-orange-500/90 text-white">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  {stats.overdue} Überfällig
                </Badge>
              )}
              {stats.progressPercentage > 80 && (
                <Badge className="bg-green-500/90 text-white">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Gut im Plan
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <ScrollArea className="h-[600px]">
            {items.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <div className={`w-16 h-16 ${bgColor} rounded-full mx-auto mb-4 flex items-center justify-center opacity-50`}>
                  {getIcon()}
                </div>
                <p className="text-lg font-medium">Keine aktiven Reparaturen</p>
                <p className="text-sm mt-1">Klicken Sie auf "Neue RMA" um zu beginnen</p>
              </div>
            ) : (
              <div className="p-6 space-y-4">
                {items.map((item) => (
                  <EnhancedRepairCard 
                    key={item.id} 
                    item={item} 
                    size="normal" 
                  />
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      <AddRmaDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        defaultProductType={type}
      />
    </>
  );
}