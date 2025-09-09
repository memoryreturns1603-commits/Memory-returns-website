import { type User, type InsertUser, type Category, type InsertCategory, type Product, type InsertProduct, type Order, type InsertOrder, type OrderItem, type InsertOrderItem, type CartItem, type InsertCartItem, type CustomOrder, type InsertCustomOrder, type Shipment, type InsertShipment, type Return, type InsertReturn } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  getUserOrders(userId: string): Promise<Order[]>;
  
  // Categories
  getCategories(): Promise<Category[]>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, updates: Partial<Category>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;
  
  // Products
  getProducts(filters?: { categoryId?: string; search?: string }): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  
  // Orders
  getOrders(userId?: string): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, updates: Partial<Order>): Promise<Order | undefined>;
  
  // Order Items
  getOrderItems(orderId: string): Promise<OrderItem[]>;
  createOrderItem(item: InsertOrderItem): Promise<OrderItem>;
  
  // Cart
  getCartItems(userId: string): Promise<CartItem[]>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: string, updates: Partial<CartItem>): Promise<CartItem | undefined>;
  removeFromCart(id: string, userId: string): Promise<boolean>;
  clearCart(userId: string): Promise<boolean>;
  
  // Custom Orders
  getCustomOrders(userId?: string): Promise<CustomOrder[]>;
  getCustomOrder(id: string): Promise<CustomOrder | undefined>;
  createCustomOrder(order: InsertCustomOrder): Promise<CustomOrder>;
  updateCustomOrder(id: string, updates: Partial<CustomOrder>): Promise<CustomOrder | undefined>;
  
  // Shipments
  getShipments(orderId?: string): Promise<Shipment[]>;
  getShipmentByTrackingId(trackingId: string): Promise<Shipment | undefined>;
  createShipment(shipment: InsertShipment): Promise<Shipment>;
  updateShipment(id: string, updates: Partial<Shipment>): Promise<Shipment | undefined>;
  
  // Returns
  getReturns(userId?: string): Promise<Return[]>;
  getReturn(id: string): Promise<Return | undefined>;
  createReturn(returnRequest: InsertReturn): Promise<Return>;
  updateReturn(id: string, updates: Partial<Return>): Promise<Return | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private categories: Map<string, Category> = new Map();
  private products: Map<string, Product> = new Map();
  private orders: Map<string, Order> = new Map();
  private orderItems: Map<string, OrderItem> = new Map();
  private cartItems: Map<string, CartItem> = new Map();
  private customOrders: Map<string, CustomOrder> = new Map();
  private shipments: Map<string, Shipment> = new Map();
  private returns: Map<string, Return> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Seed categories
    const categories = [
      { id: "cat1", name: "Photo Frames", slug: "frames", description: "Beautiful frames for your memories", isActive: true, createdAt: new Date() },
      { id: "cat2", name: "Pencil Art", slug: "pencil-art", description: "Hand-drawn pencil portraits", isActive: true, createdAt: new Date() },
      { id: "cat3", name: "3D Miniatures", slug: "3d-miniatures", description: "Personalized 3D printed figures", isActive: true, createdAt: new Date() },
      { id: "cat4", name: "Custom Orders", slug: "custom", description: "Completely customized products", isActive: true, createdAt: new Date() },
    ];
    categories.forEach(cat => this.categories.set(cat.id, cat));

    // Seed products
    const products = [
      {
        id: "prod1", name: "Custom Photo Frame - Wood", description: "Beautiful handcrafted wooden frame for your precious memories",
        price: "849.00", categoryId: "cat1", image: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        stock: 25, isCustomizable: true, isActive: true, createdAt: new Date()
      },
      {
        id: "prod2", name: "Custom Pencil Portrait", description: "Hand-drawn pencil portrait from your photo",
        price: "1299.00", categoryId: "cat2", image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        stock: 15, isCustomizable: true, isActive: true, createdAt: new Date()
      },
      {
        id: "prod3", name: "3D Miniature Figure", description: "Personalized 3D printed miniature from photos",
        price: "2499.00", categoryId: "cat3", image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        stock: 8, isCustomizable: true, isActive: true, createdAt: new Date()
      },
      {
        id: "prod4", name: "Glass Photo Frame", description: "Modern glass frame with clean design",
        price: "649.00", categoryId: "cat1", image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        stock: 30, isCustomizable: false, isActive: true, createdAt: new Date()
      },
      {
        id: "prod5", name: "Digital Art Portrait", description: "Vibrant digital artwork from your photos",
        price: "899.00", categoryId: "cat2", image: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        stock: 20, isCustomizable: true, isActive: true, createdAt: new Date()
      },
      {
        id: "prod6", name: "Wedding Frame Set", description: "Complete frame set for your wedding memories",
        price: "1899.00", categoryId: "cat1", image: "https://images.unsplash.com/photo-1519741497674-611481863552?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        stock: 12, isCustomizable: false, isActive: true, createdAt: new Date()
      },
      {
        id: "prod7", name: "Custom Caricature", description: "Fun caricature drawing from your photo",
        price: "799.00", categoryId: "cat4", image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        stock: 18, isCustomizable: true, isActive: true, createdAt: new Date()
      },
      {
        id: "prod8", name: "Memory Box Collection", description: "Wooden box to store all your precious memories",
        price: "1499.00", categoryId: "cat4", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        stock: 10, isCustomizable: false, isActive: true, createdAt: new Date()
      }
    ];
    products.forEach(prod => this.products.set(prod.id, prod));

    // Seed admin user
    const adminUser = {
      id: "admin1",
      name: "Admin User",
      email: "admin@memoryreturns.com",
      password: "admin123", // In real app, this would be hashed
      role: "admin",
      createdAt: new Date()
    };
    this.users.set(adminUser.id, adminUser);
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      role: insertUser.role || "user",
      createdAt: new Date() 
    };
    this.users.set(id, user);
    return user;
  }

  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(order => order.userId === userId)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  // Category methods
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values()).filter(cat => cat.isActive);
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    return Array.from(this.categories.values()).find(cat => cat.slug === slug);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const category: Category = { 
      ...insertCategory, 
      id, 
      description: insertCategory.description || null,
      isActive: insertCategory.isActive ?? true,
      createdAt: new Date() 
    };
    this.categories.set(id, category);
    return category;
  }

  async updateCategory(id: string, updates: Partial<Category>): Promise<Category | undefined> {
    const category = this.categories.get(id);
    if (!category) return undefined;
    
    const updatedCategory = { ...category, ...updates };
    this.categories.set(id, updatedCategory);
    return updatedCategory;
  }

  async deleteCategory(id: string): Promise<boolean> {
    return this.categories.delete(id);
  }

  // Product methods
  async getProducts(filters?: { categoryId?: string; search?: string }): Promise<Product[]> {
    let products = Array.from(this.products.values()).filter(prod => prod.isActive);
    
    if (filters?.categoryId) {
      products = products.filter(prod => prod.categoryId === filters.categoryId);
    }
    
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      products = products.filter(prod => 
        prod.name.toLowerCase().includes(searchLower) || 
        prod.description?.toLowerCase().includes(searchLower)
      );
    }
    
    return products.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { 
      ...insertProduct, 
      id, 
      description: insertProduct.description || null,
      categoryId: insertProduct.categoryId || null,
      image: insertProduct.image || null,
      stock: insertProduct.stock ?? 0,
      isCustomizable: insertProduct.isCustomizable ?? false,
      isActive: insertProduct.isActive ?? true,
      createdAt: new Date() 
    };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;
    
    const updatedProduct = { ...product, ...updates };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }

  // Order methods
  async getOrders(userId?: string): Promise<Order[]> {
    let orders = Array.from(this.orders.values());
    if (userId) {
      orders = orders.filter(order => order.userId === userId);
    }
    return orders.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = { 
      ...insertOrder, 
      id, 
      status: insertOrder.status || "pending",
      shippingAddress: insertOrder.shippingAddress || null,
      courier: insertOrder.courier || null,
      trackingId: insertOrder.trackingId || null,
      createdAt: new Date() 
    };
    this.orders.set(id, order);
    return order;
  }

  async updateOrder(id: string, updates: Partial<Order>): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;
    
    const updatedOrder = { ...order, ...updates };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  // Order Item methods
  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    return Array.from(this.orderItems.values()).filter(item => item.orderId === orderId);
  }

  async createOrderItem(insertItem: InsertOrderItem): Promise<OrderItem> {
    const id = randomUUID();
    const item: OrderItem = { 
      ...insertItem, 
      id, 
      quantity: insertItem.quantity ?? 1,
      customizations: insertItem.customizations || null
    };
    this.orderItems.set(id, item);
    return item;
  }

  // Cart methods
  async getCartItems(userId: string): Promise<CartItem[]> {
    return Array.from(this.cartItems.values()).filter(item => item.userId === userId);
  }

  async addToCart(insertItem: InsertCartItem): Promise<CartItem> {
    const id = randomUUID();
    const item: CartItem = { 
      ...insertItem, 
      id, 
      quantity: insertItem.quantity ?? 1,
      customizations: insertItem.customizations || null,
      createdAt: new Date() 
    };
    this.cartItems.set(id, item);
    return item;
  }

  async updateCartItem(id: string, updates: Partial<CartItem>): Promise<CartItem | undefined> {
    const item = this.cartItems.get(id);
    if (!item) return undefined;
    
    const updatedItem = { ...item, ...updates };
    this.cartItems.set(id, updatedItem);
    return updatedItem;
  }

  async removeFromCart(id: string, userId: string): Promise<boolean> {
    const item = this.cartItems.get(id);
    if (!item || item.userId !== userId) return false;
    return this.cartItems.delete(id);
  }

  async clearCart(userId: string): Promise<boolean> {
    const userItems = Array.from(this.cartItems.entries()).filter(([, item]) => item.userId === userId);
    userItems.forEach(([id]) => this.cartItems.delete(id));
    return true;
  }

  // Custom Order methods
  async getCustomOrders(userId?: string): Promise<CustomOrder[]> {
    let orders = Array.from(this.customOrders.values());
    if (userId) {
      orders = orders.filter(order => order.userId === userId);
    }
    return orders.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  async getCustomOrder(id: string): Promise<CustomOrder | undefined> {
    return this.customOrders.get(id);
  }

  async createCustomOrder(insertOrder: InsertCustomOrder): Promise<CustomOrder> {
    const id = randomUUID();
    const order: CustomOrder = { 
      ...insertOrder, 
      id, 
      status: insertOrder.status || "pending",
      uploadedImages: insertOrder.uploadedImages || null,
      estimatedPrice: insertOrder.estimatedPrice || null,
      finalPrice: insertOrder.finalPrice || null,
      notes: insertOrder.notes || null,
      createdAt: new Date() 
    };
    this.customOrders.set(id, order);
    return order;
  }

  async updateCustomOrder(id: string, updates: Partial<CustomOrder>): Promise<CustomOrder | undefined> {
    const order = this.customOrders.get(id);
    if (!order) return undefined;
    
    const updatedOrder = { ...order, ...updates };
    this.customOrders.set(id, updatedOrder);
    return updatedOrder;
  }

  // Shipment methods
  async getShipments(orderId?: string): Promise<Shipment[]> {
    let shipments = Array.from(this.shipments.values());
    if (orderId) {
      shipments = shipments.filter(shipment => shipment.orderId === orderId);
    }
    return shipments.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  async getShipmentByTrackingId(trackingId: string): Promise<Shipment | undefined> {
    return Array.from(this.shipments.values()).find(shipment => shipment.trackingId === trackingId);
  }

  async createShipment(insertShipment: InsertShipment): Promise<Shipment> {
    const id = randomUUID();
    const shipment: Shipment = { 
      ...insertShipment, 
      id, 
      status: insertShipment.status || "preparing",
      currentLocation: insertShipment.currentLocation || null,
      estimatedDelivery: insertShipment.estimatedDelivery || null,
      actualDelivery: insertShipment.actualDelivery || null,
      distributionPath: insertShipment.distributionPath || null,
      createdAt: new Date(), 
      updatedAt: new Date() 
    };
    this.shipments.set(id, shipment);
    return shipment;
  }

  async updateShipment(id: string, updates: Partial<Shipment>): Promise<Shipment | undefined> {
    const shipment = this.shipments.get(id);
    if (!shipment) return undefined;
    
    const updatedShipment = { ...shipment, ...updates, updatedAt: new Date() };
    this.shipments.set(id, updatedShipment);
    return updatedShipment;
  }

  // Return methods
  async getReturns(userId?: string): Promise<Return[]> {
    let returns = Array.from(this.returns.values());
    if (userId) {
      returns = returns.filter(returnItem => returnItem.userId === userId);
    }
    return returns.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }

  async getReturn(id: string): Promise<Return | undefined> {
    return this.returns.get(id);
  }

  async createReturn(insertReturn: InsertReturn): Promise<Return> {
    const id = randomUUID();
    const returnRequest: Return = { 
      ...insertReturn, 
      id, 
      status: insertReturn.status || "pending",
      processedDate: insertReturn.processedDate || null,
      refundAmount: insertReturn.refundAmount || null,
      adminNotes: insertReturn.adminNotes || null,
      requestDate: new Date(),
      createdAt: new Date() 
    };
    this.returns.set(id, returnRequest);
    return returnRequest;
  }

  async updateReturn(id: string, updates: Partial<Return>): Promise<Return | undefined> {
    const returnRequest = this.returns.get(id);
    if (!returnRequest) return undefined;
    
    const updatedReturn = { ...returnRequest, ...updates };
    this.returns.set(id, updatedReturn);
    return updatedReturn;
  }
}

export const storage = new MemStorage();
