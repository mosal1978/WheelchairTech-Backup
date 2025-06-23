import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export interface IntrexxCustomer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  customerNumber: string;
}

export interface IntrexxConnectionStatus {
  status: 'connected' | 'failed' | 'error';
  message: string;
  timestamp?: string;
}

// Hook for Intrexx customer data
export function useIntrexxCustomer(customerName: string | null) {
  return useQuery({
    queryKey: ['/api/intrexx/customer', customerName],
    queryFn: async () => {
      if (!customerName) return null;
      
      const response = await apiRequest(`/api/intrexx/customer/${encodeURIComponent(customerName)}`, {
        method: 'GET'
      });
      
      return response.json();
    },
    enabled: !!customerName,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
}

// Hook for Intrexx connection testing
export function useIntrexxConnection() {
  const { toast } = useToast();

  return useQuery({
    queryKey: ['/api/intrexx/test'],
    queryFn: async (): Promise<IntrexxConnectionStatus> => {
      try {
        const response = await apiRequest('/api/intrexx/test', {
          method: 'GET'
        });
        
        return response.json();
      } catch (error) {
        return {
          status: 'error',
          message: 'Verbindung zu Intrexx fehlgeschlagen'
        };
      }
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: 1,
  });
}

// Hook for creating repair orders in Intrexx
export function useCreateIntrexxRepairOrder() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ rmaNumber, customerId, productData }: {
      rmaNumber: string;
      customerId: string;
      productData: any;
    }) => {
      const response = await apiRequest('/api/intrexx/repair-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rmaNumber, customerId, productData })
      });
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Intrexx Integration',
        description: `Reparaturauftrag ${data.orderId} in Intrexx erstellt`,
      });
    },
    onError: (error) => {
      toast({
        title: 'Intrexx Fehler',
        description: 'Reparaturauftrag konnte nicht in Intrexx erstellt werden',
        variant: 'destructive'
      });
    }
  });
}

// Hook for updating repair order status in Intrexx
export function useUpdateIntrexxStatus() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ orderId, status, notes }: {
      orderId: string;
      status: string;
      notes?: string;
    }) => {
      const response = await apiRequest(`/api/intrexx/repair-order/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, notes })
      });
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Intrexx Update',
        description: 'Status in Intrexx aktualisiert',
      });
    },
    onError: () => {
      toast({
        title: 'Intrexx Fehler',
        description: 'Status konnte nicht in Intrexx aktualisiert werden',
        variant: 'destructive'
      });
    }
  });
}

// Hook for managing Intrexx integration state
export function useIntrexx() {
  const [selectedCustomer, setSelectedCustomer] = useState<IntrexxCustomer | null>(null);
  const [isIntrexxEnabled, setIsIntrexxEnabled] = useState(true);

  const connectionQuery = useIntrexxConnection();
  const createOrderMutation = useCreateIntrexxRepairOrder();
  const updateStatusMutation = useUpdateIntrexxStatus();

  const isConnected = connectionQuery.data?.status === 'connected';
  const connectionError = connectionQuery.data?.status === 'error' || connectionQuery.data?.status === 'failed';

  return {
    // State
    selectedCustomer,
    setSelectedCustomer,
    isIntrexxEnabled,
    setIsIntrexxEnabled,
    
    // Connection status
    isConnected,
    connectionError,
    connectionStatus: connectionQuery.data,
    isTestingConnection: connectionQuery.isLoading,
    
    // Mutations
    createRepairOrder: createOrderMutation.mutate,
    updateStatus: updateStatusMutation.mutate,
    isCreatingOrder: createOrderMutation.isPending,
    isUpdatingStatus: updateStatusMutation.isPending,
    
    // Refetch connection
    refetchConnection: connectionQuery.refetch,
  };
}