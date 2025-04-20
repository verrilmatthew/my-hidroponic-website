const { ApolloServer } = require('apollo-server-express');
const express = require('express');
const mongoose = require('mongoose');
const { typeDefs } = require('./schema');
const resolvers = require('./resolvers');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const contactController = require('./controllers/contactController');
const orderController = require('./controllers/orderController');
const webhooks = require('./webhooks');
require('dotenv').config();

// Model Mongoose
const Product = require('./models/product');
const Customer = require('./models/customer');
const Review = require('./models/review');
const Order = require('./models/order');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Koneksi MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/sayur-segar', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('Terhubung ke MongoDB'))
.catch(err => console.error('Kesalahan koneksi MongoDB:', err));

// Middleware untuk autentikasi
const getCustomer = async (req) => {
  const token = req.headers.authorization || '';
  
  if (token) {
    try {
      const decoded = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET);
      return await Customer.findById(decoded.id);
    } catch (err) {
      return null;
    }
  }
  return null;
};

// Konfigurasi Apollo Server
const server = new ApolloServer({
  typeDefs,
  resolvers,
  context: async ({ req }) => {
    const currentUser = await getCustomer(req);
    return {
      Product,
      Customer,
      Review,
      Order,
      currentUser
    };
  },
  playground: true,
  introspection: true,
  subscriptions: {
    path: '/subscriptions',
    onConnect: async (connectionParams) => {
      if (connectionParams.authToken) {
        try {
          const decoded = jwt.verify(connectionParams.authToken, process.env.JWT_SECRET);
          return { currentUser: await Customer.findById(decoded.id) };
        } catch (err) {
          return { currentUser: null };
        }
      }
      return { currentUser: null };
    }
  }
});

// Routes
app.post('/api/contact', contactController.submitContact);
app.post('/api/orders', orderController.createOrder);
app.get('/api/orders', orderController.getOrders);
app.put('/api/orders/:orderId/status', orderController.updateOrderStatus);

// Webhook routes
app.use('/api/webhooks', webhooks);

// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan pada server'
    });
});

// Mulai server
async function startServer() {
  await server.start();
  server.applyMiddleware({ app });
  
  const PORT = process.env.PORT || 4000;
  const httpServer = app.listen(PORT, () => {
    console.log(`Server GraphQL berjalan di http://localhost:${PORT}${server.graphqlPath}`);
    console.log(`Subscriptions berjalan di ws://localhost:${PORT}${server.subscriptionsPath}`);
    console.log(`Webhooks tersedia di http://localhost:${PORT}/api/webhooks`);
  });

  server.installSubscriptionHandlers(httpServer);
}

startServer(); 