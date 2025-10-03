// ===== FILE: app/src/services/paymentService.ts (Updated) ===== 

import Razorpay from 'react-native-razorpay';
import axios from 'axios';
import { RAZORPAY_KEY_ID } from '../appwrite'; // Assuming you expose the Key ID here

// CRITICAL SECURITY NOTE: 
// The PUBLIC Razorpay Key ID is needed for the client-side initiation.
// The SECRET Key MUST ONLY be used on your secure backend (server.js).
// Use environment variables for the Key ID in production builds.

const BACKEND_URL = 'http://127.0.0.1:8080'; // Use your actual production backend URL

const PaymentService = {
    /**
     * 1. Creates a Razorpay order via the secure backend.
     * 2. Opens the Razorpay payment modal on the client.
     * 3. Verifies the payment via the secure backend after success.
     * @param amountInPaise The amount in the smallest unit (paise for INR).
     * @param currency The currency (e.g., 'INR').
     * @param userId The ID of the user initiating the payment.
     */
    initiatePayment: async (amountInPaise: number, currency: string = 'INR', userId: string) => {
        try {
            // 1. Create Order via Backend
            console.log('Requesting order creation from backend...');
            const orderResponse = await axios.post(`${BACKEND_URL}/api/create-order`, {
                amount: amountInPaise,
                currency: currency,
                receipt: `receipt_user_${userId}_${Date.now()}`
            });

            const orderData = orderResponse.data;
            if (!orderData || !orderData.id) {
                throw new Error('Failed to create Razorpay order.');
            }

            // 2. Configure and Open Razorpay Modal
            const options = {
                description: 'HeadsUp Pro Subscription',
                image: 'https://example.com/logo.png', // Replace with your logo URL
                currency: orderData.currency,
                key: RAZORPAY_KEY_ID || 'rzp_test_YOUR_PUBLIC_KEY', // FALLBACK/Placeholder
                amount: orderData.amount,
                name: 'HeadsUp App',
                order_id: orderData.id,
                prefill: {
                    email: '', // Get from user profile
                    contact: '', // Get from user profile
                    name: userId // Placeholder
                },
                theme: { color: '#007AFF' }
            };

            const paymentResponse = await Razorpay.open(options);

            // Payment successful on client side, now verify it securely on the backend
            console.log('Payment success on client. Verifying securely...');
            
            // 3. Verify Payment via Backend
            const verifyResponse = await axios.post(`${BACKEND_URL}/api/verify-payment`, {
                orderId: paymentResponse.razorpay_order_id,
                paymentId: paymentResponse.razorpay_payment_id,
                signature: paymentResponse.razorpay_signature,
            });

            if (verifyResponse.data.status === 'success') {
                console.log('Payment verified and subscription activated successfully.');
                return { success: true, message: verifyResponse.data.message };
            } else {
                // Verification failed, log this as a critical error.
                console.error('Payment verification failed on backend:', verifyResponse.data.error);
                throw new Error('Payment was successful but failed final verification.');
            }

        } catch (error: any) {
            console.error('Payment Flow Error:', error.message || error);
            
            if (error.code === 2) { // Razorpay specific code for user cancellation
                 return { success: false, message: 'Payment cancelled by user.' };
            }

            let errorMessage = 'Payment failed. Please try again.';
            if (error.response && error.response.data && error.response.data.error) {
                errorMessage = error.response.data.error;
            }

            return { success: false, message: errorMessage };
        }
    },
};

export default PaymentService;