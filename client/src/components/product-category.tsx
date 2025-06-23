import { Plus, Accessibility, Battery, Zap } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { RepairItem } from "@shared/schema";
import RepairItemCard from "./repair-item-card";
import AddRmaDialog from "./add-rma-dialog";
import { useState } from "react";

interface ProductCategoryProps {
  type: string;
  title: string;
  icon: string;
  items: RepairItem[];
  iconColor: string;
  bgColor: string;
}

export default function ProductCategory({
  type,
  title,
  icon,
  items,
  iconColor,
  bgColor,
}: ProductCategoryProps) {
  const [showAddDialog, setShowAddDialog] = useState(false);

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

  return (
    <>
      <Card className="shadow-sm border border-gray-200">
        <CardHeader className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 ${bgColor} rounded-lg flex items-center justify-center`}>
                {getIcon()}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                <p className="text-sm text-gray-500">
                  Aktive Reparaturen: <span>{items.length}</span>
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAddDialog(true)}
              className="p-2 text-gray-400 hover:text-gray-600"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <ScrollArea className="space-y-4 max-h-96">
            {items.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Keine aktiven Reparaturen
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <RepairItemCard key={item.id} item={item} />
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
