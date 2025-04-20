// Konfigurasi Midtrans
const midtransConfig = {
    clientKey: 'YOUR_MIDTRANS_CLIENT_KEY',
    serverKey: 'YOUR_MIDTRANS_SERVER_KEY',
    isProduction: false // Set true untuk production
};

// Inisialisasi Midtrans
const midtransClient = require('midtrans-client');

// Membuat Snap instance
const snap = new midtransClient.Snap({
    isProduction: midtransConfig.isProduction,
    serverKey: midtransConfig.serverKey,
    clientKey: midtransConfig.clientKey
});

// Fungsi untuk membuat transaksi
async function createTransaction(orderDetails) {
    try {
        const parameter = {
            transaction_details: {
                order_id: orderDetails.orderId,
                gross_amount: orderDetails.amount
            },
            credit_card: {
                secure: true
            },
            customer_details: {
                first_name: orderDetails.customerName,
                email: orderDetails.customerEmail,
                phone: orderDetails.customerPhone
            },
            item_details: orderDetails.items.map(item => ({
                id: item.id,
                price: item.price,
                quantity: item.quantity,
                name: item.name
            }))
        };

        const transaction = await snap.createTransaction(parameter);
        return transaction;
    } catch (error) {
        console.error('Error creating transaction:', error);
        throw error;
    }
}

// Fungsi untuk menangani callback dari Midtrans
async function handlePaymentCallback(notification) {
    try {
        const statusResponse = await snap.transaction.notification(notification);
        const orderId = statusResponse.order_id;
        const transactionStatus = statusResponse.transaction_status;
        const fraudStatus = statusResponse.fraud_status;

        // Update status pesanan di database
        await updateOrderStatus(orderId, transactionStatus, fraudStatus);

        return {
            success: true,
            message: 'Payment status updated successfully'
        };
    } catch (error) {
        console.error('Error handling payment callback:', error);
        throw error;
    }
}

// Fungsi untuk mendapatkan status transaksi
async function getTransactionStatus(orderId) {
    try {
        const status = await snap.transaction.status(orderId);
        return status;
    } catch (error) {
        console.error('Error getting transaction status:', error);
        throw error;
    }
}

// Fungsi untuk mengupdate status pesanan di database
async function updateOrderStatus(orderId, status, fraudStatus) {
    // Implementasi update status di database
    // Contoh:
    // await Order.updateOne(
    //     { orderId },
    //     { 
    //         status,
    //         fraudStatus,
    //         updatedAt: new Date()
    //     }
    // );
}

// Export fungsi-fungsi
module.exports = {
    createTransaction,
    handlePaymentCallback,
    getTransactionStatus
}; 