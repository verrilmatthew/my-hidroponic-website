const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Order = require('./models/order');
const Customer = require('./models/customer');
const Product = require('./models/product');

// Middleware untuk verifikasi signature webhook
const verifyWebhook = (req, res, next) => {
  const signature = req.headers['x-webhook-signature'];
  const payload = JSON.stringify(req.body);
  
  const expectedSignature = crypto
    .createHmac('sha256', process.env.WEBHOOK_SECRET)
    .update(payload)
    .digest('hex');
    
  if (signature !== expectedSignature) {
    return res.status(401).json({ error: 'Invalid webhook signature' });
  }
  
  next();
};

// Webhook untuk pembayaran
router.post('/payment', verifyWebhook, async (req, res) => {
  try {
    const { orderId, status, paymentMethod, amount } = req.body;
    
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    // Update status pesanan berdasarkan status pembayaran
    switch (status) {
      case 'success':
        order.status = 'paid';
        order.paymentMethod = paymentMethod;
        order.paymentAmount = amount;
        order.paymentDate = new Date();
        break;
      case 'failed':
        order.status = 'payment_failed';
        break;
      case 'refunded':
        order.status = 'refunded';
        break;
    }
    
    await order.save();
    
    // Kirim notifikasi ke sistem lain jika diperlukan
    // Misalnya: sistem pengiriman, sistem akuntansi, dll
    
    res.json({ success: true, message: 'Payment webhook processed' });
  } catch (error) {
    console.error('Payment webhook error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Webhook untuk pengiriman
router.post('/shipping', verifyWebhook, async (req, res) => {
  try {
    const { orderId, status, trackingNumber, estimatedDelivery } = req.body;
    
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    // Update status pengiriman
    order.shippingStatus = status;
    order.trackingNumber = trackingNumber;
    order.estimatedDelivery = estimatedDelivery;
    
    if (status === 'delivered') {
      order.status = 'completed';
      order.deliveryDate = new Date();
    }
    
    await order.save();
    
    res.json({ success: true, message: 'Shipping webhook processed' });
  } catch (error) {
    console.error('Shipping webhook error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Webhook untuk integrasi dengan sistem inventory
router.post('/inventory', verifyWebhook, async (req, res) => {
  try {
    const { productId, stock, action } = req.body;
    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Update stok berdasarkan aksi
    switch (action) {
      case 'add':
        product.stock += stock;
        break;
      case 'subtract':
        product.stock -= stock;
        break;
      case 'set':
        product.stock = stock;
        break;
    }
    
    await product.save();
    
    res.json({ success: true, message: 'Inventory webhook processed' });
  } catch (error) {
    console.error('Inventory webhook error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Webhook untuk integrasi dengan sistem CRM
router.post('/crm', verifyWebhook, async (req, res) => {
  try {
    const { customerId, action, data } = req.body;
    
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    
    // Update data pelanggan berdasarkan aksi
    switch (action) {
      case 'update':
        Object.assign(customer, data);
        break;
      case 'add_note':
        customer.notes = customer.notes || [];
        customer.notes.push({
          content: data.note,
          date: new Date()
        });
        break;
    }
    
    await customer.save();
    
    res.json({ success: true, message: 'CRM webhook processed' });
  } catch (error) {
    console.error('CRM webhook error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Webhook untuk notifikasi SMS/Email
router.post('/notification', verifyWebhook, async (req, res) => {
  try {
    const { type, recipient, template, data } = req.body;
    
    // Implementasi pengiriman notifikasi
    // Misalnya: kirim email, SMS, atau push notification
    
    res.json({ success: true, message: 'Notification webhook processed' });
  } catch (error) {
    console.error('Notification webhook error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router; 