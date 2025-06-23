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
                className="bg-blue-600 hover:bg-blue-700 text-white"
                disabled={isLoading}
              >
                <Plus className="w-4 h-4 mr-2" />
                Neue RMA
              </Button>

              <Button
                onClick={handleSave}
                variant="outline"
                className="border-green-500 text-green-600 hover:bg-green-50"
                disabled={isLoading}
              >
                <Save className="w-4 h-4 mr-2" />
                Speichern
              </Button>

              <Button
                onClick={handleDelete}
                variant="outline"
                className="border-red-500 text-red-600 hover:bg-red-50"
                disabled={isLoading || selectedItems.length === 0}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Löschen
              </Button>

              <Button
                onClick={handleEmailSend}
                variant="outline"
                className="border-purple-500 text-purple-600 hover:bg-purple-50"
                disabled={isLoading || selectedItems.length === 0}
              >
                <Mail className="w-4 h-4 mr-2" />
                E-Mail
              </Button>

              <Button
                onClick={handleExport}
                variant="outline"
                className="border-orange-500 text-orange-600 hover:bg-orange-50"
                disabled={isLoading}
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>

              <Button
                onClick={handleRefresh}
                variant="outline"
                className="border-gray-500 text-gray-600 hover:bg-gray-50"
                disabled={isLoading}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Aktualisieren
              </Button>
            </div>

            {/* Zusätzliche Informationen */}
            <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div><strong>Speichern:</strong> Alle Änderungen dauerhaft speichern</div>
                <div><strong>E-Mail:</strong> Status-Updates an Kunden senden</div>
                <div><strong>Export:</strong> Daten als Excel-Datei herunterladen</div>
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