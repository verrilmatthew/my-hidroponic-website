const { PubSub, withFilter } = require('apollo-server-express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pubsub = new PubSub();

const resolvers = {
  Query: {
    // Resolver untuk produk
    products: async (_, { category, search, sortBy, limit, offset }, { Product }) => {
      let query = {};
      
      if (category) {
        query.category = category;
      }
      
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }
      
      let products = Product.find(query);
      
      if (sortBy) {
        const sortOptions = {
          'terbaru': { createdAt: -1 },
          'termurah': { price: 1 },
          'termahal': { price: -1 }
        };
        products = products.sort(sortOptions[sortBy]);
      }
      
      if (limit) {
        products = products.limit(limit);
      }
      
      if (offset) {
        products = products.skip(offset);
      }
      
      return await products;
    },
    
    product: async (_, { id }, { Product }) => {
      return await Product.findById(id);
    },
    
    // Resolver untuk pelanggan
    customers: async (_, __, { Customer }) => {
      return await Customer.find();
    },
    
    customer: async (_, { id }, { Customer }) => {
      return await Customer.findById(id);
    },
    
    // Resolver untuk review
    reviews: async (_, { productId }, { Review }) => {
      return await Review.find({ productId }).populate('customer');
    },
    
    // Resolver untuk pesanan
    orders: async (_, { customerId }, { Order }) => {
      const query = customerId ? { customerId } : {};
      return await Order.find(query).populate('customer');
    },
    
    order: async (_, { id }, { Order }) => {
      return await Order.findById(id).populate('customer');
    },

    // Query untuk mendapatkan data customer yang sedang login
    me: async (_, __, { Customer, currentUser }) => {
      if (!currentUser) {
        throw new Error('Not authenticated');
      }
      return await Customer.findById(currentUser.id);
    }
  },
  
  Mutation: {
    // Mutasi untuk produk
    createProduct: async (_, { input }, { Product }) => {
      const product = new Product(input);
      return await product.save();
    },
    
    updateProduct: async (_, { id, input }, { Product }) => {
      const updatedProduct = await Product.findByIdAndUpdate(id, input, { new: true });
      pubsub.publish('PRODUCT_STOCK_UPDATED', { productStockUpdated: updatedProduct });
      return updatedProduct;
    },
    
    deleteProduct: async (_, { id }, { Product }) => {
      await Product.findByIdAndDelete(id);
      return true;
    },
    
    // Mutasi untuk pelanggan
    createCustomer: async (_, { input }, { Customer }) => {
      const customer = new Customer(input);
      return await customer.save();
    },
    
    updateCustomer: async (_, { id, input }, { Customer }) => {
      return await Customer.findByIdAndUpdate(id, input, { new: true });
    },
    
    deleteCustomer: async (_, { id }, { Customer }) => {
      await Customer.findByIdAndDelete(id);
      return true;
    },
    
    // Mutasi untuk review
    createReview: async (_, { input }, { Review }) => {
      const review = new Review(input);
      const savedReview = await review.save();
      pubsub.publish('NEW_REVIEW_ADDED', { 
        newReviewAdded: savedReview,
        productId: input.productId 
      });
      return savedReview;
    },
    
    updateReview: async (_, { id, input }, { Review }) => {
      return await Review.findByIdAndUpdate(id, input, { new: true });
    },
    
    deleteReview: async (_, { id }, { Review }) => {
      await Review.findByIdAndDelete(id);
      return true;
    },
    
    // Mutasi untuk pesanan
    createOrder: async (_, { input }, { Order, Product }) => {
      let total = 0;
      for (const item of input.items) {
        const product = await Product.findById(item.productId);
        total += product.price * item.quantity;
      }
      
      const order = new Order({
        ...input,
        total,
        status: 'pending'
      });
      
      const savedOrder = await order.save();
      pubsub.publish('ORDER_STATUS_CHANGED', { orderStatusChanged: savedOrder });
      return savedOrder;
    },
    
    updateOrderStatus: async (_, { id, status }, { Order }) => {
      const updatedOrder = await Order.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      ).populate('customer');
      
      pubsub.publish('ORDER_STATUS_CHANGED', { orderStatusChanged: updatedOrder });
      return updatedOrder;
    },
    
    deleteOrder: async (_, { id }, { Order }) => {
      await Order.findByIdAndDelete(id);
      return true;
    },

    // Mutasi untuk login
    login: async (_, { email, password }, { Customer }) => {
      const customer = await Customer.findOne({ email });
      if (!customer) {
        throw new Error('Email tidak ditemukan');
      }

      const valid = await bcrypt.compare(password, customer.password);
      if (!valid) {
        throw new Error('Password salah');
      }

      const token = jwt.sign(
        { id: customer.id, email: customer.email },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
      );

      return {
        token,
        customer
      };
    },

    // Mutasi untuk registrasi
    register: async (_, { input }, { Customer }) => {
      const existingCustomer = await Customer.findOne({ email: input.email });
      if (existingCustomer) {
        throw new Error('Email sudah terdaftar');
      }

      const hashedPassword = await bcrypt.hash(input.password, 10);
      const customer = new Customer({
        ...input,
        password: hashedPassword
      });

      await customer.save();

      const token = jwt.sign(
        { id: customer.id, email: customer.email },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
      );

      return {
        token,
        customer
      };
    }
  },
  
  Subscription: {
    orderStatusChanged: {
      subscribe: () => pubsub.asyncIterator(['ORDER_STATUS_CHANGED'])
    },
    newReviewAdded: {
      subscribe: withFilter(
        () => pubsub.asyncIterator(['NEW_REVIEW_ADDED']),
        (payload, variables) => payload.productId === variables.productId
      )
    },
    productStockUpdated: {
      subscribe: () => pubsub.asyncIterator(['PRODUCT_STOCK_UPDATED'])
    }
  },
  
  // Resolver untuk field yang membutuhkan populasi
  Order: {
    items: async (order, _, { Product }) => {
      const items = await Promise.all(
        order.items.map(async (item) => {
          const product = await Product.findById(item.productId);
          return {
            ...item.toObject(),
            product
          };
        })
      );
      return items;
    }
  }
};

module.exports = resolvers; 
