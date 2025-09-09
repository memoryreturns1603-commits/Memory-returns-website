import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";
import { insertUserSchema, insertProductSchema, insertOrderSchema, insertCartItemSchema, insertCustomOrderSchema, insertShipmentSchema, insertReturnSchema, insertCategorySchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Create uploads directory if it doesn't exist
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Configure multer for file uploads
  const upload = multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => {
        cb(null, uploadsDir);
      },
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
      }
    }),
    fileFilter: (req, file, cb) => {
      const allowedTypes = /jpeg|jpg|png|gif|webp/;
      const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
      const mimetype = allowedTypes.test(file.mimetype);
      
      if (mimetype && extname) {
        return cb(null, true);
      } else {
        cb(new Error('Only image files are allowed'));
      }
    },
    limits: {
      fileSize: 5 * 1024 * 1024 // 5MB limit
    }
  });

  // Serve uploaded files statically
  app.use('/uploads', express.static(uploadsDir));

  // Auth middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session?.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }
    next();
  };

  const requireAdmin = (req: any, res: any, next: any) => {
    if (!req.session?.userId || req.session?.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }
    next();
  };

  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(data.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const user = await storage.createUser(data);
      req.session.userId = user.id;
      req.session.role = user.role;
      
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      req.session.role = user.role;
      
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!req.session?.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  // Category routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Product routes
  app.get("/api/products", async (req, res) => {
    try {
      const { category, search } = req.query;
      
      let categoryId;
      if (category && typeof category === "string") {
        const categoryObj = await storage.getCategoryBySlug(category);
        categoryId = categoryObj?.id;
      }

      const products = await storage.getProducts({
        categoryId,
        search: typeof search === "string" ? search : undefined
      });
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // File upload endpoint
  app.post("/api/upload", requireAuth, upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      const fileUrl = `/uploads/${req.file.filename}`;
      res.json({ url: fileUrl, filename: req.file.filename });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Admin: Create product
  app.post("/api/products", requireAdmin, async (req, res) => {
    try {
      const data = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(data);
      res.json(product);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Admin: Update product
  app.put("/api/products/:id", requireAdmin, async (req, res) => {
    try {
      const data = insertProductSchema.partial().parse(req.body);
      const product = await storage.updateProduct(req.params.id, data);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Admin: Delete product
  app.delete("/api/products/:id", requireAdmin, async (req, res) => {
    try {
      const success = await storage.deleteProduct(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json({ message: "Product deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Category management
  app.post("/api/categories", requireAdmin, async (req, res) => {
    try {
      const data = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(data);
      res.json(category);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/categories/:id", requireAdmin, async (req, res) => {
    try {
      const data = insertCategorySchema.partial().parse(req.body);
      const category = await storage.updateCategory(req.params.id, data);
      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }
      res.json(category);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/categories/:id", requireAdmin, async (req, res) => {
    try {
      const success = await storage.deleteCategory(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Category not found" });
      }
      res.json({ message: "Category deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Get all users
  app.get("/api/users", requireAdmin, async (req, res) => {
    try {
      const users = await storage.getUsers();
      // Remove passwords from response
      const safeUsers = users.map(user => {
        const { password, ...safeUser } = user;
        return safeUser;
      });
      res.json(safeUsers);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Admin: Get user orders
  app.get("/api/users/:id/orders", requireAdmin, async (req, res) => {
    try {
      const orders = await storage.getUserOrders(req.params.id);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Cart routes
  app.get("/api/cart", requireAuth, async (req, res) => {
    try {
      const cartItems = await storage.getCartItems(req.session.userId);
      res.json(cartItems);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/cart", requireAuth, async (req, res) => {
    try {
      const data = insertCartItemSchema.parse({
        ...req.body,
        userId: req.session.userId
      });
      const cartItem = await storage.addToCart(data);
      res.json(cartItem);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/cart/:id", requireAuth, async (req, res) => {
    try {
      const { quantity } = req.body;
      const cartItem = await storage.updateCartItem(req.params.id, { quantity });
      if (!cartItem) {
        return res.status(404).json({ message: "Cart item not found" });
      }
      res.json(cartItem);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/cart/:id", requireAuth, async (req, res) => {
    try {
      const success = await storage.removeFromCart(req.params.id, req.session.userId!);
      if (!success) {
        return res.status(404).json({ message: "Cart item not found" });
      }
      res.json({ message: "Item removed from cart" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Order routes
  app.get("/api/orders", requireAuth, async (req, res) => {
    try {
      const userId = req.session.role === "admin" ? undefined : req.session.userId;
      const orders = await storage.getOrders(userId);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/orders", requireAuth, async (req, res) => {
    try {
      const data = insertOrderSchema.parse({
        ...req.body,
        userId: req.session.userId
      });
      const order = await storage.createOrder(data);
      
      // Create order items and clear cart
      const { items } = req.body;
      if (items && Array.isArray(items)) {
        for (const item of items) {
          await storage.createOrderItem({
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            customizations: item.customizations
          });
        }
      }
      
      await storage.clearCart(req.session.userId);
      res.json(order);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/orders/:id", requireAdmin, async (req, res) => {
    try {
      const order = await storage.updateOrder(req.params.id, req.body);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Custom order routes
  app.get("/api/custom-orders", requireAuth, async (req, res) => {
    try {
      const userId = req.session.role === "admin" ? undefined : req.session.userId;
      const customOrders = await storage.getCustomOrders(userId);
      res.json(customOrders);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/custom-orders", requireAuth, upload.array('images', 5), async (req, res) => {
    try {
      const uploadedImages = req.files ? (req.files as Express.Multer.File[]).map(file => `/uploads/${file.filename}`) : [];
      
      const data = insertCustomOrderSchema.parse({
        ...req.body,
        userId: req.session.userId!,
        uploadedImages
      });
      const customOrder = await storage.createCustomOrder(data);
      res.json(customOrder);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/custom-orders/:id", requireAdmin, async (req, res) => {
    try {
      const customOrder = await storage.updateCustomOrder(req.params.id, req.body);
      if (!customOrder) {
        return res.status(404).json({ message: "Custom order not found" });
      }
      res.json(customOrder);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Shipment routes
  app.get("/api/shipments", requireAdmin, async (req, res) => {
    try {
      const { orderId } = req.query;
      const shipments = await storage.getShipments(
        typeof orderId === "string" ? orderId : undefined
      );
      res.json(shipments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/tracking/:trackingId", async (req, res) => {
    try {
      const shipment = await storage.getShipmentByTrackingId(req.params.trackingId);
      if (!shipment) {
        return res.status(404).json({ message: "Tracking ID not found" });
      }
      
      // Return limited info for non-admin users
      if (req.session?.role !== "admin") {
        const { distributionPath, ...publicShipment } = shipment;
        res.json(publicShipment);
      } else {
        res.json(shipment);
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/shipments", requireAdmin, async (req, res) => {
    try {
      const data = insertShipmentSchema.parse(req.body);
      const shipment = await storage.createShipment(data);
      res.json(shipment);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/shipments/:id", requireAdmin, async (req, res) => {
    try {
      const shipment = await storage.updateShipment(req.params.id, req.body);
      if (!shipment) {
        return res.status(404).json({ message: "Shipment not found" });
      }
      res.json(shipment);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Return routes
  app.get("/api/returns", requireAuth, async (req, res) => {
    try {
      const userId = req.session.role === "admin" ? undefined : req.session.userId;
      const returns = await storage.getReturns(userId);
      res.json(returns);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/returns", requireAuth, async (req, res) => {
    try {
      const data = insertReturnSchema.parse({
        ...req.body,
        userId: req.session.userId
      });
      const returnRequest = await storage.createReturn(data);
      res.json(returnRequest);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/returns/:id", requireAdmin, async (req, res) => {
    try {
      const returnRequest = await storage.updateReturn(req.params.id, req.body);
      if (!returnRequest) {
        return res.status(404).json({ message: "Return request not found" });
      }
      res.json(returnRequest);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Mock courier API endpoints for integration
  app.get("/api/courier/status/:courier/:trackingId", async (req, res) => {
    try {
      const { courier, trackingId } = req.params;
      
      // Mock courier responses
      const mockStatuses = {
        "ST Couriers": {
          location: "Chennai Distribution Center",
          status: "In Transit",
          estimatedDelivery: "2024-12-28"
        },
        "Professional Couriers": {
          location: "Mumbai Hub",
          status: "Out for Delivery",
          estimatedDelivery: "2024-12-27"
        },
        "Francs Express": {
          location: "Delhi Warehouse",
          status: "Preparing",
          estimatedDelivery: "2024-12-29"
        },
        "Radhi Meena Travels": {
          location: "Bangalore Terminal",
          status: "In Transit",
          estimatedDelivery: "2024-12-30"
        },
        "A1 Parcels": {
          location: "Hyderabad Center",
          status: "Delivered",
          estimatedDelivery: "2024-12-26"
        }
      };

      const status = mockStatuses[courier as keyof typeof mockStatuses];
      if (!status) {
        return res.status(404).json({ message: "Courier not supported" });
      }

      res.json({ trackingId, courier, ...status });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
