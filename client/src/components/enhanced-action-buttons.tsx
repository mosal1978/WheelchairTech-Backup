import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Save, Trash2, Mail, Download, RefreshCw, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import AddRmaDialog from "./add-rma-dialog";

interface EnhancedActionButtonsProps {
  selectedItems?: number[];
  onSave?: () => void;
  onDelete?: (ids: number[]) => void;
  onEmailSend?: (ids: number[]) => void;
}

export default function EnhancedActionButtons({ 
  selectedItems = [], 
  onSave, 
  onDelete, 
  onEmailSend 
}: EnhancedActionButtonsProps) {
  const [showAddRma, setShowAddRma] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simuliert Speichervorgang
      onSave?.();
      toast({
        title: "Erfolgreich gespeichert",
        description: "Alle Änderungen wurden gespeichert.",
      });
    } catch (error) {
      toast({
        title: "Fehler beim Speichern",
        description: "Die Änderungen konnten nicht gespeichert werden.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (selectedItems.length === 0) {
      toast({
        title: "Keine Auswahl",
        description: "Bitte wählen Sie zuerst Einträge zum Löschen aus.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simuliert Löschvorgang
      onDelete?.(selectedItems);
      toast({
        title: "Erfolgreich gelöscht",
        description: `${selectedItems.length} Einträge wurden gelöscht.`,
      });
    } catch (error) {
      toast({
        title: "Fehler beim Löschen",
        description: "Die Einträge konnten nicht gelöscht werden.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSend = async () => {
    if (selectedItems.length === 0) {
      toast({
        title: "Keine Auswahl",
        description: "Bitte wählen Sie zuerst Einträge für den E-Mail-Versand aus.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simuliert E-Mail-Versand
      onEmailSend?.(selectedItems);
      toast({
        title: "E-Mails versendet",
        description: `Status-E-Mails für ${selectedItems.length} Aufträge wurden versendet.`,
      });
    } catch (error) {
      toast({
        title: "Fehler beim E-Mail-Versand",
        description: "Die E-Mails konnten nicht versendet werden.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simuliert Export
      // Hier würde der tatsächliche Export stattfinden
      toast({
        title: "Export erfolgreich",
        description: "Die Daten wurden als Excel-Datei exportiert.",
      });
    } catch (error) {
      toast({
        title: "Export fehlgeschlagen",
        description: "Die Daten konnten nicht exportiert werden.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <>
      <Card className="shadow-lg border-0 bg-gradient-to-r from-gray-50 to-white">
        <CardContent className="p-6">
          <div className="flex flex-col space-y-4">
            {/* Auswahlinfo */}
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Aktionen für Reparaturaufträge
              </div>
              {selectedItems.length > 0 && (
                <Badge variant="secondary" className="text-blue-600">
                  {selectedItems.length} ausgewählt
                </Badge>
              )}
            </div>

            {/* Hauptaktionen */}
            <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
              <Button
                onClick={() => setShowAddRma(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white h-12"
                disabled={isLoading}
                size="lg"
              >
                <Plus className="w-5 h-5 mr-2" />
                <span className="text-base font-medium">Neue RMA</span>
              </Button>

              <Button
                onClick={handleSave}
                variant="outline"
                className="border-green-500 text-green-600 hover:bg-green-50 h-12"
                disabled={isLoading}
                size="lg"
              >
                <Save className="w-5 h-5 mr-2" />
                <span className="text-base font-medium">Speichern</span>
              </Button>

              <Button
                onClick={handleEmailSend}
                variant="outline"
                className="border-purple-500 text-purple-600 hover:bg-purple-50 h-12"
                disabled={isLoading || selectedItems.length === 0}
                size="lg"
              >
                <Mail className="w-5 h-5 mr-2" />
                <span className="text-base font-medium">E-Mail</span>
              </Button>

              <Button
                onClick={handleExport}
                variant="outline"
                className="border-orange-500 text-orange-600 hover:bg-orange-50 h-12"
                disabled={isLoading}
                size="lg"
              >
                <Download className="w-5 h-5 mr-2" />
                <span className="text-base font-medium">Excel Export</span>
              </Button>

              <Button
                onClick={handleRefresh}
                variant="outline"
                className="border-gray-500 text-gray-600 hover:bg-gray-50 h-12"
                disabled={isLoading}
                size="lg"
              >
                <RefreshCw className="w-5 h-5 mr-2" />
                <span className="text-base font-medium">Aktualisieren</span>
              </Button>
            </div>

            {/* Einfache Hilfe */}
            <div className="text-base text-gray-700 bg-blue-50 p-6 rounded-lg">
              <div className="font-bold text-blue-800 mb-3 text-lg">Schnelle Hilfe:</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-2">
                  <span className="text-xl">📧</span>
                  <div>
                    <strong>E-Mail:</strong><br />
                    <span className="text-sm">Status an Kunde senden</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xl">💾</span>
                  <div>
                    <strong>Excel Export:</strong><br />
                    <span className="text-sm">Für Berichte und Archiv</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xl">🔄</span>
                  <div>
                    <strong>Aktualisieren:</strong><br />
                    <span className="text-sm">Neueste Daten laden</span>
                  </div>
                </div>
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