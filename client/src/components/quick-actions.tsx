import { PlusCircle, CheckSquare, FileText, ShoppingCart } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import AddRmaDialog from "./add-rma-dialog";

export default function QuickActions() {
  const [showAddRma, setShowAddRma] = useState(false);

  return (
    <>
      <Card className="mt-8 shadow-sm border border-gray-200">
        <CardHeader className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Schnellaktionen</h3>
          <p className="text-sm text-gray-500">Häufig verwendete Funktionen</p>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button
              variant="ghost"
              className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors h-auto"
              onClick={() => setShowAddRma(true)}
            >
              <PlusCircle className="text-2xl text-sunrise-blue mb-2" />
              <span className="text-sm font-medium text-gray-900">Neue RMA</span>
            </Button>
            
            <Button
              variant="ghost"
              className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors h-auto"
              onClick={() => {
                // TODO: Implement bulk status update
              }}
            >
              <CheckSquare className="text-2xl text-green-600 mb-2" />
              <span className="text-sm font-medium text-gray-900">Status Update</span>
            </Button>
            
            <Button
              variant="ghost"
              className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors h-auto"
              onClick={() => {
                // TODO: Generate daily report
              }}
            >
              <FileText className="text-2xl text-red-600 mb-2" />
              <span className="text-sm font-medium text-gray-900">Tagesbericht</span>
            </Button>
            
            <Button
              variant="ghost"
              className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors h-auto"
              onClick={() => {
                // TODO: Open parts ordering system
              }}
            >
              <ShoppingCart className="text-2xl text-orange-600 mb-2" />
              <span className="text-sm font-medium text-gray-900">Teile bestellen</span>
            </Button>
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
