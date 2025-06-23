// Intrexx Integration for Real Data Exchange
import { Request, Response } from "express";

export interface IntrexxCustomer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  customerNumber: string;
}

export interface IntrexxConfig {
  baseUrl: string;
  apiKey: string;
  username: string;
  password: string;
}

// Intrexx API Client
export class IntrexxClient {
  private config: IntrexxConfig;
  private sessionToken?: string;

  constructor(config: IntrexxConfig) {
    this.config = config;
  }

  // Authenticate with Intrexx
  async authenticate(): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          username: this.config.username,
          password: this.config.password,
          apiKey: this.config.apiKey
        })
      });

      if (response.ok) {
        const data = await response.json();
        this.sessionToken = data.sessionToken || data.token;
        return true;
      }
      
      console.error('Intrexx authentication failed:', response.status, response.statusText);
      return false;
    } catch (error) {
      console.error('Intrexx authentication error:', error);
      return false;
    }
  }

  // Get customer data from Intrexx
  async getCustomer(customerName: string): Promise<IntrexxCustomer | null> {
    if (!this.sessionToken) {
      const authenticated = await this.authenticate();
      if (!authenticated) return null;
    }

    try {
      // Search for customer by name
      const searchResponse = await fetch(`${this.config.baseUrl}/api/customers/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.sessionToken}`,
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          searchTerm: customerName,
          fields: ['name', 'phone', 'email', 'address', 'customerNumber']
        })
      });

      if (searchResponse.ok) {
        const customers = await searchResponse.json();
        if (customers && customers.length > 0) {
          return {
            id: customers[0].id,
            name: customers[0].name,
            phone: customers[0].phone || customers[0].telephone,
            email: customers[0].email,
            address: customers[0].address,
            customerNumber: customers[0].customerNumber || customers[0].custNo
          };
        }
      }

      return null;
    } catch (error) {
      console.error('Error fetching customer from Intrexx:', error);
      return null;
    }
  }

  // Update customer data in Intrexx
  async updateCustomer(customerId: string, data: Partial<IntrexxCustomer>): Promise<boolean> {
    if (!this.sessionToken) {
      const authenticated = await this.authenticate();
      if (!authenticated) return false;
    }

    try {
      const response = await fetch(`${this.config.baseUrl}/api/customers/${customerId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.sessionToken}`,
          'Accept': 'application/json'
        },
        body: JSON.stringify(data)
      });

      return response.ok;
    } catch (error) {
      console.error('Error updating customer in Intrexx:', error);
      return false;
    }
  }

  // Create repair order in Intrexx
  async createRepairOrder(rmaNumber: string, customerId: string, productData: any): Promise<string | null> {
    if (!this.sessionToken) {
      const authenticated = await this.authenticate();
      if (!authenticated) return null;
    }

    try {
      const response = await fetch(`${this.config.baseUrl}/api/repair-orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.sessionToken}`,
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          rmaNumber,
          customerId,
          productType: productData.productType,
          productModel: productData.productModel,
          issue: productData.issue,
          priority: productData.priority,
          estimatedHours: productData.estimatedHours,
          status: 'received',
          receivedDate: new Date().toISOString()
        })
      });

      if (response.ok) {
        const result = await response.json();
        return result.orderId || result.id;
      }

      return null;
    } catch (error) {
      console.error('Error creating repair order in Intrexx:', error);
      return null;
    }
  }

  // Update repair order status in Intrexx
  async updateRepairOrderStatus(orderId: string, status: string, notes?: string): Promise<boolean> {
    if (!this.sessionToken) {
      const authenticated = await this.authenticate();
      if (!authenticated) return false;
    }

    try {
      const response = await fetch(`${this.config.baseUrl}/api/repair-orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.sessionToken}`,
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          status,
          notes,
          updatedDate: new Date().toISOString()
        })
      });

      return response.ok;
    } catch (error) {
      console.error('Error updating repair order status in Intrexx:', error);
      return false;
    }
  }
}

// Initialize Intrexx client with environment variables
export function createIntrexxClient(): IntrexxClient | null {
  const config: IntrexxConfig = {
    baseUrl: process.env.INTREXX_BASE_URL || '',
    apiKey: process.env.INTREXX_API_KEY || '',
    username: process.env.INTREXX_USERNAME || '',
    password: process.env.INTREXX_PASSWORD || ''
  };

  // Check if all required config is present
  if (!config.baseUrl || !config.apiKey || !config.username || !config.password) {
    console.warn('Intrexx configuration incomplete. Some environment variables are missing.');
    return null;
  }

  return new IntrexxClient(config);
}

// Express middleware for Intrexx integration
export function setupIntrexxRoutes(app: any) {
  const intrexxClient = createIntrexxClient();

  if (!intrexxClient) {
    console.warn('Intrexx integration disabled - missing configuration');
    return;
  }

  // Get customer data from Intrexx
  app.get('/api/intrexx/customer/:name', async (req: Request, res: Response) => {
    try {
      const customerName = decodeURIComponent(req.params.name);
      const customer = await intrexxClient.getCustomer(customerName);
      
      if (customer) {
        res.json(customer);
      } else {
        res.status(404).json({ message: 'Customer not found in Intrexx' });
      }
    } catch (error) {
      console.error('Intrexx customer lookup error:', error);
      res.status(500).json({ message: 'Error connecting to Intrexx' });
    }
  });

  // Create repair order in Intrexx
  app.post('/api/intrexx/repair-order', async (req: Request, res: Response) => {
    try {
      const { rmaNumber, customerId, productData } = req.body;
      const orderId = await intrexxClient.createRepairOrder(rmaNumber, customerId, productData);
      
      if (orderId) {
        res.json({ orderId, message: 'Repair order created in Intrexx' });
      } else {
        res.status(500).json({ message: 'Failed to create repair order in Intrexx' });
      }
    } catch (error) {
      console.error('Intrexx repair order creation error:', error);
      res.status(500).json({ message: 'Error connecting to Intrexx' });
    }
  });

  // Update repair order status in Intrexx
  app.put('/api/intrexx/repair-order/:orderId/status', async (req: Request, res: Response) => {
    try {
      const { orderId } = req.params;
      const { status, notes } = req.body;
      
      const success = await intrexxClient.updateRepairOrderStatus(orderId, status, notes);
      
      if (success) {
        res.json({ message: 'Status updated in Intrexx' });
      } else {
        res.status(500).json({ message: 'Failed to update status in Intrexx' });
      }
    } catch (error) {
      console.error('Intrexx status update error:', error);
      res.status(500).json({ message: 'Error connecting to Intrexx' });
    }
  });

  // Test Intrexx connection
  app.get('/api/intrexx/test', async (req: Request, res: Response) => {
    try {
      const authenticated = await intrexxClient.authenticate();
      
      if (authenticated) {
        res.json({ 
          status: 'connected', 
          message: 'Intrexx connection successful',
          timestamp: new Date().toISOString()
        });
      } else {
        res.status(500).json({ 
          status: 'failed', 
          message: 'Intrexx authentication failed' 
        });
      }
    } catch (error) {
      console.error('Intrexx connection test error:', error);
      res.status(500).json({ 
        status: 'error', 
        message: 'Error testing Intrexx connection' 
      });
    }
  });
}