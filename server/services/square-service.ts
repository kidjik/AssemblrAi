/**
 * Square API Service - NFC Payment Integration
 * Handles Square OAuth, payments, webhooks, and account management
 */

// @ts-ignore - squareup module doesn't have TypeScript definitions
import { ApiClient, Environment, PaymentsApi, LocationsApi, OAuthApi, WebhooksApi, OrdersApi, CatalogApi } from 'squareup';
import crypto from 'crypto';
import { storage } from '../storage';

interface SquareConfig {
  applicationId: string;
  environment: Environment;
  accessToken?: string;
  webhookSignatureKey?: string;
}

interface PaymentRequest {
  amount: number; // Amount in cents
  currency: string;
  sourceId: string; // From Square Web Payments SDK
  locationId: string;
  referenceId?: string;
  note?: string;
  buyerEmail?: string;
  autocomplete?: boolean;
}

interface RefundRequest {
  paymentId: string;
  amount: number; // Amount in cents to refund
  currency: string;
  reason?: string;
}

interface WebhookEvent {
  merchant_id: string;
  type: string;
  event_id: string;
  created_at: string;
  data: any;
}

export class SquareService {
  private client: ApiClient;
  private paymentsApi: PaymentsApi;
  private locationsApi: LocationsApi;
  private oauthApi: OAuthApi;
  private webhooksApi: WebhooksApi;
  private ordersApi: OrdersApi;
  private catalogApi: CatalogApi;

  constructor(config: SquareConfig) {
    this.client = new ApiClient({
      environment: config.environment,
      accessToken: config.accessToken,
    });

    this.paymentsApi = new PaymentsApi(this.client);
    this.locationsApi = new LocationsApi(this.client);
    this.oauthApi = new OAuthApi(this.client);
    this.webhooksApi = new WebhooksApi(this.client);
    this.ordersApi = new OrdersApi(this.client);
    this.catalogApi = new CatalogApi(this.client);
  }

  /**
   * Initialize Square service for a business user
   */
  static async createForBusiness(businessId: string): Promise<SquareService | null> {
    try {
      const user = await storage.getUser(businessId);
      if (!user || !user.squareAccessToken || !user.squareApplicationId) {
        console.error('Square credentials not found for business:', businessId);
        return null;
      }

      const config: SquareConfig = {
        applicationId: user.squareApplicationId,
        environment: process.env.NODE_ENV === 'production' ? Environment.Production : Environment.Sandbox,
        accessToken: user.squareAccessToken,
        webhookSignatureKey: user.squareWebhookSignatureKey || undefined,
      };

      return new SquareService(config);
    } catch (error) {
      console.error('Error creating Square service for business:', error);
      return null;
    }
  }

  /**
   * OAuth - Get authorization URL for Square account connection
   */
  static getAuthorizationUrl(applicationId: string, state: string): string {
    const baseUrl = process.env.NODE_ENV === 'production' 
      ? 'https://connect.squareup.com'
      : 'https://connect.squareupsandbox.com';
    
    const params = new URLSearchParams({
      client_id: applicationId,
      scope: 'PAYMENTS_READ PAYMENTS_WRITE ORDERS_READ ORDERS_WRITE',
      session: 'false',
      state: state,
    });

    return `${baseUrl}/oauth2/authorize?${params.toString()}`;
  }

  /**
   * OAuth - Exchange authorization code for access token
   */
  async exchangeAuthorizationCode(authorizationCode: string, applicationId: string, applicationSecret: string) {
    try {
      const response = await this.oauthApi.obtainToken({
        clientId: applicationId,
        clientSecret: applicationSecret,
        code: authorizationCode,
        grantType: 'authorization_code',
      });

      if (response.result.accessToken) {
        return {
          accessToken: response.result.accessToken,
          refreshToken: response.result.refreshToken,
          expiresAt: response.result.expiresAt,
          merchantId: response.result.merchantId,
        };
      }

      throw new Error('No access token received from Square');
    } catch (error) {
      console.error('Error exchanging Square authorization code:', error);
      throw error;
    }
  }

  /**
   * Get Square locations for the connected account
   */
  async getLocations() {
    try {
      const response = await this.locationsApi.listLocations();
      return response.result.locations || [];
    } catch (error) {
      console.error('Error getting Square locations:', error);
      throw error;
    }
  }

  /**
   * Process a payment using Square Payments API
   */
  async processPayment(paymentRequest: PaymentRequest, businessId: string) {
    try {
      const idempotencyKey = crypto.randomUUID();
      
      const createPaymentRequest = {
        sourceId: paymentRequest.sourceId,
        idempotencyKey,
        amountMoney: {
          amount: BigInt(paymentRequest.amount),
          currency: paymentRequest.currency,
        },
        locationId: paymentRequest.locationId,
        referenceId: paymentRequest.referenceId,
        note: paymentRequest.note,
        buyerEmailAddress: paymentRequest.buyerEmail,
        autocomplete: paymentRequest.autocomplete ?? true,
      };

      const response = await this.paymentsApi.createPayment(createPaymentRequest);
      
      if (response.result.payment) {
        const payment = response.result.payment;
        
        // Store transaction in our database
        const transactionData = {
          businessId,
          squareTransactionId: payment.id!,
          squareLocationId: paymentRequest.locationId,
          amount: (Number(payment.amountMoney?.amount || 0) / 100).toString(),
          currency: payment.amountMoney?.currency || 'USD',
          totalAmount: (Number(payment.totalMoney?.amount || 0) / 100).toString(),
          paymentMethod: this.getPaymentMethodFromSource(paymentRequest.sourceId),
          paymentType: 'digital_wallet', // Default for web payments
          status: payment.status === 'COMPLETED' ? 'completed' : 'pending',
          squarePaymentStatus: payment.status,
          receiptNumber: payment.receiptNumber,
          receiptUrl: payment.receiptUrl,
          description: paymentRequest.note || 'Square payment',
          customerEmail: paymentRequest.buyerEmail,
          processedAt: new Date(),
        };

        await storage.createSquareTransaction(transactionData);
        
        return {
          success: true,
          payment,
          transactionId: payment.id,
        };
      }

      throw new Error('Payment processing failed');
    } catch (error) {
      console.error('Error processing Square payment:', error);
      throw error;
    }
  }

  /**
   * Refund a payment
   */
  async refundPayment(refundRequest: RefundRequest, businessId: string) {
    try {
      const idempotencyKey = crypto.randomUUID();
      
      const createRefundRequest = {
        idempotencyKey,
        amountMoney: {
          amount: BigInt(refundRequest.amount),
          currency: refundRequest.currency,
        },
        paymentId: refundRequest.paymentId,
        reason: refundRequest.reason || 'Customer refund request',
      };

      const response = await this.paymentsApi.refundPayment(createRefundRequest);
      
      if (response.result.refund) {
        const refund = response.result.refund;
        
        // Update transaction in our database
        const transaction = await storage.getSquareTransactionBySquareId(refundRequest.paymentId);
        if (transaction) {
          await storage.refundSquareTransaction(
            transaction.id,
            (Number(refund.amountMoney?.amount || 0) / 100).toString(),
            refundRequest.reason || 'Customer refund request',
            businessId
          );
        }
        
        return {
          success: true,
          refund,
          refundId: refund.id,
        };
      }

      throw new Error('Refund processing failed');
    } catch (error) {
      console.error('Error processing Square refund:', error);
      throw error;
    }
  }

  /**
   * Verify webhook signature
   */
  static verifyWebhookSignature(body: string, signature: string, signatureKey: string, url: string): boolean {
    try {
      const stringToSign = url + body;
      const expectedSignature = crypto
        .createHmac('sha1', signatureKey)
        .update(stringToSign, 'utf8')
        .digest('base64');
      
      return signature === expectedSignature;
    } catch (error) {
      console.error('Error verifying webhook signature:', error);
      return false;
    }
  }

  /**
   * Process Square webhook event
   */
  static async processWebhookEvent(eventData: WebhookEvent, businessId: string) {
    try {
      // Store webhook event
      const webhookEventData = {
        businessId,
        squareEventId: eventData.event_id,
        eventType: eventData.type,
        eventData: eventData,
        squareCreatedAt: new Date(eventData.created_at),
        status: 'pending',
      };

      const storedEvent = await storage.createSquareWebhookEvent(webhookEventData);

      // Process different event types
      switch (eventData.type) {
        case 'payment.created':
        case 'payment.updated':
          await SquareService.handlePaymentEvent(eventData, businessId, storedEvent.id);
          break;
        
        case 'refund.created':
        case 'refund.updated':
          await SquareService.handleRefundEvent(eventData, businessId, storedEvent.id);
          break;
        
        default:
          console.log(`Unhandled Square webhook event type: ${eventData.type}`);
          await storage.updateSquareWebhookEventStatus(
            storedEvent.id,
            'ignored',
            `Unhandled event type: ${eventData.type}`
          );
      }

      return { success: true, eventId: storedEvent.id };
    } catch (error) {
      console.error('Error processing Square webhook event:', error);
      throw error;
    }
  }

  /**
   * Handle payment webhook events
   */
  private static async handlePaymentEvent(eventData: WebhookEvent, businessId: string, webhookEventId: number) {
    try {
      const payment = eventData.data.object.payment;
      
      // Check if transaction already exists
      let transaction = await storage.getSquareTransactionBySquareId(payment.id);
      
      if (!transaction) {
        // Create new transaction record
        const transactionData = {
          businessId,
          squareTransactionId: payment.id,
          squareLocationId: payment.location_id,
          amount: (Number(payment.amount_money?.amount || 0) / 100).toString(),
          currency: payment.amount_money?.currency || 'USD',
          totalAmount: (Number(payment.total_money?.amount || 0) / 100).toString(),
          paymentMethod: 'card', // Default for webhook events
          paymentType: 'unknown',
          status: payment.status === 'COMPLETED' ? 'completed' : 'pending',
          squarePaymentStatus: payment.status,
          receiptNumber: payment.receipt_number,
          receiptUrl: payment.receipt_url,
          description: 'Square webhook payment',
          squareWebhookEventId: webhookEventId.toString(),
          processedAt: new Date(),
        };

        transaction = await storage.createSquareTransaction(transactionData);
      } else {
        // Update existing transaction
        await storage.updateSquareTransactionStatus(
          transaction.id,
          payment.status === 'COMPLETED' ? 'completed' : 'pending',
          payment.status
        );
      }

      await storage.updateSquareWebhookEventStatus(webhookEventId, 'processed', 'Payment event processed successfully');
    } catch (error) {
      console.error('Error handling payment webhook event:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      await storage.updateSquareWebhookEventStatus(
        webhookEventId,
        'failed',
        `Error processing payment event: ${errorMessage}`
      );
      throw error;
    }
  }

  /**
   * Handle refund webhook events
   */
  private static async handleRefundEvent(eventData: WebhookEvent, businessId: string, webhookEventId: number) {
    try {
      const refund = eventData.data.object.refund;
      
      // Find the original transaction
      const transaction = await storage.getSquareTransactionBySquareId(refund.payment_id);
      
      if (transaction) {
        await storage.refundSquareTransaction(
          transaction.id,
          (Number(refund.amount_money?.amount || 0) / 100).toString(),
          refund.reason || 'Square webhook refund',
          businessId
        );
      }

      await storage.updateSquareWebhookEventStatus(webhookEventId, 'processed', 'Refund event processed successfully');
    } catch (error) {
      console.error('Error handling refund webhook event:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      await storage.updateSquareWebhookEventStatus(
        webhookEventId,
        'failed',
        `Error processing refund event: ${errorMessage}`
      );
      throw error;
    }
  }

  /**
   * Get payment method from source ID
   */
  private getPaymentMethodFromSource(sourceId: string): string {
    if (sourceId.startsWith('cnon:')) return 'card';
    if (sourceId.startsWith('tok:')) return 'token';
    if (sourceId.includes('apple-pay')) return 'apple_pay';
    if (sourceId.includes('google-pay')) return 'google_pay';
    if (sourceId.includes('samsung-pay')) return 'samsung_pay';
    return 'unknown';
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshAccessToken(refreshToken: string, applicationId: string, applicationSecret: string) {
    try {
      const response = await this.oauthApi.obtainToken({
        clientId: applicationId,
        clientSecret: applicationSecret,
        refreshToken: refreshToken,
        grantType: 'refresh_token',
      });

      if (response.result.accessToken) {
        return {
          accessToken: response.result.accessToken,
          refreshToken: response.result.refreshToken,
          expiresAt: response.result.expiresAt,
        };
      }

      throw new Error('No access token received from Square refresh');
    } catch (error) {
      console.error('Error refreshing Square access token:', error);
      throw error;
    }
  }

  /**
   * Test Square connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const locations = await this.getLocations();
      return locations.length > 0;
    } catch (error) {
      console.error('Square connection test failed:', error);
      return false;
    }
  }

  /**
   * Get payment details by Square payment ID
   */
  async getPayment(paymentId: string) {
    try {
      const response = await this.paymentsApi.getPayment(paymentId);
      return response.result.payment;
    } catch (error) {
      console.error('Error getting Square payment:', error);
      throw error;
    }
  }

  /**
   * List payments for a location within date range
   */
  async listPayments(locationId: string, beginTime?: string, endTime?: string) {
    try {
      const response = await this.paymentsApi.listPayments({
        locationId,
        beginTime,
        endTime,
        sortOrder: 'DESC',
      });
      return response.result.payments || [];
    } catch (error) {
      console.error('Error listing Square payments:', error);
      throw error;
    }
  }
}

// Export singleton instance for global use
export const squareService = {
  createForBusiness: SquareService.createForBusiness,
  getAuthorizationUrl: SquareService.getAuthorizationUrl,
  verifyWebhookSignature: SquareService.verifyWebhookSignature,
  processWebhookEvent: SquareService.processWebhookEvent,
};