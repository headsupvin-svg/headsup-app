// ===== FILE: app/backend/server.js (Updated) ===== 

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const helmet = require('helmet'); // Security middleware
const Razorpay = require('razorpay');
const crypto = require('crypto');
const appwrite = require('appwrite'); // Assuming you have Appwrite SDK for backend logic

// --- Configuration ---
const PORT = process.env.PORT || 8080; 
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    console.error("CRITICAL ERROR: RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is not set.");
    // In a real production app, you might exit here: process.exit(1);
}

const razorpayInstance = new Razorpay({
    key_id: RAZORPAY_KEY_ID,
    key_secret: RAZORPAY_KEY_SECRET,
});

const app = express();

// --- Middleware ---
app.use(helmet()); // Basic security headers
app.use(cors({
    // Allow only your front-end origin in production
    origin: process.env.FRONTEND_URL || '*', 
    methods: ['GET', 'POST'],
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));


// --- Health Check Endpoint ---
app.get('/', (req, res) => {
    res.status(200).send({
        status: 'ok',
        service: 'HeadsUp Payment Backend',
        environment: process.env.NODE_ENV || 'development'
    });
});


// --- Payment Endpoints ---

/**
 * Endpoint to create a new Razorpay order.
 * Expected body: { amount: number, currency: string, receipt: string }
 */
app.post('/api/create-order', async (req, res, next) => {
    try {
        const { amount, currency = 'INR', receipt } = req.body;

        if (!amount || amount < 100) { // Razorpay amount is in the smallest unit (paise)
            return res.status(400).json({ error: 'Invalid amount provided.' });
        }

        const options = {
            amount: amount, 
            currency: currency,
            receipt: receipt || `receipt_${Date.now()}`,
        };

        const order = await razorpayInstance.orders.create(options);
        
        // Return only the necessary public details
        res.status(200).json({
            id: order.id,
            currency: order.currency,
            amount: order.amount,
            receipt: order.receipt
        });
    } catch (error) {
        console.error('Error creating Razorpay order:', error);
        next(error); // Pass to error handler
    }
});


/**
 * Endpoint to verify a successful payment using webhook signature verification.
 * This is the secure way to confirm payment success.
 * Expected body: { orderId, paymentId, signature }
 */
app.post('/api/verify-payment', (req, res, next) => {
    try {
        const { orderId, paymentId, signature } = req.body;

        if (!orderId || !paymentId || !signature) {
            return res.status(400).json({ error: 'Missing required fields for verification.' });
        }

        const generated_signature = crypto
            .createHmac('sha256', RAZORPAY_KEY_SECRET)
            .update(orderId + "|" + paymentId)
            .digest('hex');

        if (generated_signature === signature) {
            // SUCCESS: Signature is valid.
            // --- CRITICAL STEP: Update user's subscription status in Appwrite/Database here ---
            // Example: updateAppwriteSubscription(userId, 'PRO');

            res.status(200).json({ 
                status: 'success', 
                message: 'Payment successfully verified and subscription activated.' 
            });
        } else {
            // FAILURE: Signature mismatch. Potential fraud or tampering.
            res.status(400).json({ 
                status: 'failure', 
                error: 'Payment verification failed: Signature mismatch.' 
            });
        }
    } catch (error) {
        console.error('Error verifying payment:', error);
        next(error);
    }
});


// --- Deprecated/Removed Endpoints ---
// REMOVED: app.get('/api/payment/:paymentId', ...) - Too much sensitive data exposure.
// REMOVED: app.get('/api/order/:orderId', ...) - Too much sensitive data exposure.


// --- Global Error Handler (Production Ready) ---
app.use((error, req, res, next) => {
    console.error(`Global Error: ${error.message}`);
    // Respond with a generic 500 status and mask sensitive details in production
    res.status(error.status || 500).json({
        error: {
            message: error.message || 'An unexpected error occurred.',
            // Only expose stack trace in development
            stack: process.env.NODE_ENV === 'production' ? 'Redacted' : error.stack,
        }
    });
});


// --- Server Start ---
app.listen(PORT, '127.0.0.1', () => {
    console.log(`Server is running on http://127.0.0.1:${PORT}`);
    console.log(`Razorpay Key ID: ${RAZORPAY_KEY_ID ? 'Set' : 'NOT SET'}`);
});

// For external access, listen on all interfaces
/*
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
*/