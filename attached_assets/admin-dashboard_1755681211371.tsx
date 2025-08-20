import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { 
  BarChart3, 
  Package, 
  Users, 
  ShoppingCart, 
  RotateCcw, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  TrendingUp,
  DollarSign
} from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProductSchema } from "@shared/schema";
import type { Order, Product, User, Return, Contact, Category } from "@shared/schema";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Redirect non-admin users
  if (user && user.role !== 'admin') {
    setLocation('/dashboard');
    return null;
  }

  const { data: orders = [], isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/admin/orders"],
    enabled: !!user && user.role === 'admin'
  });

  const { data: products = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    enabled: !!user && user.role === 'admin'
  });

  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    enabled: !!user && user.role === 'admin'
  });

  const { data: returns = [], isLoading: returnsLoading } = useQuery<Return[]>({
    queryKey: ["/api/admin/returns"],
    enabled: !!user && user.role === 'admin'
  });

  const { data: contacts = [], isLoading: contactsLoading } = useQuery<Contact[]>({
    queryKey: ["/api/admin/contacts"],
    enabled: !!user && user.role === 'admin'
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    enabled: !!user && user.role === 'admin'
  });

  const productForm = useForm({
    resolver: zodResolver(insertProductSchema),
    defaultValues: {
      name: "",
      description: "",
      price: "",
      categoryId: "",
      stock: 0,
      image: "",
      isActive: true
    }
  });

  const createProductMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/admin/products", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      productForm.reset();
      toast({
        title: "Success",
        description: "Product created successfully"
      });
    }
  });

  const updateProductMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("PUT", `/api/admin/products/${editingProduct?.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setEditingProduct(null);
      productForm.reset();
      toast({
        title: "Success",
        description: "Product updated successfully"
      });
    }
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Success",
        description: "Product deleted successfully"
      });
    }
  });

  const updateOrderStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await apiRequest("PUT", `/api/admin/orders/${id}/status`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      toast({
        title: "Success",
        description: "Order status updated successfully"
      });
    }
  });

  const updateReturnStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await apiRequest("PUT", `/api/admin/returns/${id}/status`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/returns"] });
      toast({
        title: "Success",
        description: "Return status updated successfully"
      });
    }
  });

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center" data-testid="admin-login-required">
        <h2 className="text-2xl font-bold text-custom-gray mb-4">Admin Access Required</h2>
        <p className="text-custom-gray mb-6">Please log in with admin credentials.</p>
        <Link href="/login" data-testid="link-login">
          <Button className="bg-black text-white hover:bg-custom-gray">
            Go to Login
          </Button>
        </Link>
      </div>
    );
  }

  const onSubmitProduct = (data: any) => {
    if (editingProduct) {
      updateProductMutation.mutate(data);
    } else {
      createProductMutation.mutate(data);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    productForm.reset({
      name: product.name,
      description: product.description || "",
      price: product.price,
      categoryId: product.categoryId || "",
      stock: product.stock,
      image: product.image || "",
      isActive: product.isActive ?? true
    });
  };

  // Calculate statistics
  const totalRevenue = orders.reduce((sum, order) => sum + parseFloat(order.total), 0);
  const pendingOrders = orders.filter(order => order.status === 'pending').length;
  const totalUsers = users.length;
  const pendingReturns = returns.filter(ret => ret.status === 'pending').length;

  return (
    <div className="min-h-screen bg-gray-50" data-testid="page-admin-dashboard">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-sm border-r border-gray-200 min-h-screen">
          <div className="p-6">
            <div className="flex flex-col mb-6">
              <h1 className="font-fatlion text-xl font-bold text-custom-gray" data-testid="text-admin-brand">
                Memory Returns
              </h1>
              <p className="font-crimson text-sm text-custom-gray" data-testid="text-admin-subtitle">
                ADMIN PANEL
              </p>
            </div>
            
            <nav className="space-y-2">
              <div className="flex items-center space-x-3 text-black bg-gray-100 p-3 rounded-lg">
                <BarChart3 className="h-4 w-4" />
                <span>Dashboard</span>
              </div>
            </nav>
            
            <div className="mt-6 pt-6 border-t border-gray-200">
              <Button 
                variant="ghost" 
                onClick={() => logout()}
                className="w-full justify-start text-custom-gray hover:text-black"
                data-testid="button-admin-logout"
              >
                <span>Logout</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-custom-gray" data-testid="text-dashboard-title">
              Admin Dashboard
            </h2>
            <p className="text-custom-gray" data-testid="text-dashboard-subtitle">
              Manage your e-commerce store
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-custom-gray">Total Orders</p>
                    <p className="text-2xl font-bold text-custom-gray" data-testid="text-total-orders">
                      {orders.length}
                    </p>
                  </div>
                  <ShoppingCart className="text-custom-gray h-8 w-8" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-custom-gray">Revenue</p>
                    <p className="text-2xl font-bold text-custom-gray" data-testid="text-total-revenue">
                      ${totalRevenue.toFixed(2)}
                    </p>
                  </div>
                  <DollarSign className="text-custom-gray h-8 w-8" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-custom-gray">Products</p>
                    <p className="text-2xl font-bold text-custom-gray" data-testid="text-total-products">
                      {products.length}
                    </p>
                  </div>
                  <Package className="text-custom-gray h-8 w-8" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-custom-gray">Users</p>
                    <p className="text-2xl font-bold text-custom-gray" data-testid="text-total-users">
                      {totalUsers}
                    </p>
                  </div>
                  <Users className="text-custom-gray h-8 w-8" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="orders" className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="orders" data-testid="tab-orders">Orders</TabsTrigger>
              <TabsTrigger value="products" data-testid="tab-products">Products</TabsTrigger>
              <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
              <TabsTrigger value="returns" data-testid="tab-returns">Returns</TabsTrigger>
              <TabsTrigger value="contacts" data-testid="tab-contacts">Contacts</TabsTrigger>
            </TabsList>

            {/* Orders Tab */}
            <TabsContent value="orders">
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle className="text-custom-gray" data-testid="text-orders-title">
                    Order Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {ordersLoading ? (
                    <div className="h-64 bg-gray-100 rounded animate-pulse" />
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order ID</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orders.map((order) => (
                          <TableRow key={order.id} data-testid={`order-row-${order.id}`}>
                            <TableCell className="font-medium" data-testid={`text-order-id-${order.id}`}>
                              #{order.id.slice(0, 8)}
                            </TableCell>
                            <TableCell data-testid={`text-order-user-${order.id}`}>
                              {order.userId.slice(0, 8)}
                            </TableCell>
                            <TableCell data-testid={`text-order-total-${order.id}`}>
                              ${parseFloat(order.total).toFixed(2)}
                            </TableCell>
                            <TableCell>
                              <Select
                                value={order.status}
                                onValueChange={(status) => updateOrderStatusMutation.mutate({ id: order.id, status })}
                              >
                                <SelectTrigger className="w-32" data-testid={`select-order-status-${order.id}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="shipped">Shipped</SelectItem>
                                  <SelectItem value="delivered">Delivered</SelectItem>
                                  <SelectItem value="returned">Returned</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell data-testid={`text-order-date-${order.id}`}>
                              {new Date(order.createdAt || '').toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm" data-testid={`button-view-order-${order.id}`}>
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Products Tab */}
            <TabsContent value="products">
              <Card className="border-gray-200">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-custom-gray" data-testid="text-products-title">
                    Product Management
                  </CardTitle>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="bg-black text-white hover:bg-custom-gray" data-testid="button-add-product">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Product
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle data-testid="text-product-dialog-title">
                          {editingProduct ? 'Edit Product' : 'Add New Product'}
                        </DialogTitle>
                      </DialogHeader>
                      <Form {...productForm}>
                        <form onSubmit={productForm.handleSubmit(onSubmitProduct)} className="space-y-4" data-testid="form-product">
                          <FormField
                            control={productForm.control}
                            name="name"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel data-testid="label-product-name">Name</FormLabel>
                                <FormControl>
                                  <Input data-testid="input-product-name" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={productForm.control}
                            name="description"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel data-testid="label-product-description">Description</FormLabel>
                                <FormControl>
                                  <Textarea data-testid="textarea-product-description" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={productForm.control}
                            name="price"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel data-testid="label-product-price">Price</FormLabel>
                                <FormControl>
                                  <Input type="number" step="0.01" data-testid="input-product-price" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={productForm.control}
                            name="categoryId"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel data-testid="label-product-category">Category</FormLabel>
                                <FormControl>
                                  <Select onValueChange={field.onChange} value={field.value}>
                                    <SelectTrigger data-testid="select-product-category">
                                      <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {categories.map((category) => (
                                        <SelectItem key={category.id} value={category.id}>
                                          {category.name}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={productForm.control}
                            name="image"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel data-testid="label-product-image">Image URL</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="Enter image URL" 
                                    data-testid="input-product-image"
                                    {...field} 
                                  />
                                </FormControl>
                                <FormMessage />
                                {field.value && (
                                  <div className="mt-2">
                                    <img 
                                      src={field.value} 
                                      alt="Product preview" 
                                      className="w-20 h-20 object-cover rounded border"
                                      onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                      }}
                                      data-testid="img-product-preview"
                                    />
                                  </div>
                                )}
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={productForm.control}
                            name="stock"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel data-testid="label-product-stock">Stock</FormLabel>
                                <FormControl>
                                  <Input 
                                    type="number" 
                                    data-testid="input-product-stock"
                                    {...field}
                                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <Button 
                            type="submit" 
                            className="w-full bg-black text-white hover:bg-custom-gray"
                            disabled={createProductMutation.isPending || updateProductMutation.isPending}
                            data-testid="button-save-product"
                          >
                            {editingProduct ? 'Update Product' : 'Create Product'}
                          </Button>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  {productsLoading ? (
                    <div className="h-64 bg-gray-100 rounded animate-pulse" />
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Image</TableHead>
                          <TableHead>Name</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead>Stock</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {products.map((product) => (
                          <TableRow key={product.id} data-testid={`product-row-${product.id}`}>
                            <TableCell data-testid={`cell-product-image-${product.id}`}>
                              {product.image ? (
                                <img 
                                  src={product.image} 
                                  alt={product.name}
                                  className="w-12 h-12 object-cover rounded border"
                                  onError={(e) => {
                                    e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQ4IiBoZWlnaHQ9IjQ4IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yNCAxNkMyMS43OTA5IDE2IDE5LjkxMDIgMTcuNzkwOSAxOS45MTAyIDIwQzE5LjkxMDIgMjIuMjA5MSAyMS43OTA5IDI0IDI0IDI0QzI2LjIwOTEgMjQgMjguMDg5OCAyMi4yMDkxIDI4LjA4OTggMjBDMjguMDg5OCAxNy43OTA5IDI2LjIwOTEgMTYgMjQgMTZaIiBmaWxsPSIjOUNBM0FGIi8+CjxwYXRoIGQ9Ik0zNiAzMkgxMlYzNkgzNlYzMloiIGZpbGw9IiM5Q0EzQUYiLz4KPC9zdmc+';
                                  }}
                                  data-testid={`img-product-${product.id}`}
                                />
                              ) : (
                                <div className="w-12 h-12 bg-gray-100 rounded border flex items-center justify-center">
                                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-gray-400">
                                    <path d="M21 19V5C21 3.9 20.1 3 19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19ZM8.5 13.5L11 16.51L14.5 12L19 18H5L8.5 13.5Z" fill="currentColor"/>
                                  </svg>
                                </div>
                              )}
                            </TableCell>
                            <TableCell className="font-medium" data-testid={`text-product-name-${product.id}`}>
                              {product.name}
                            </TableCell>
                            <TableCell data-testid={`text-product-price-${product.id}`}>
                              ${parseFloat(product.price).toFixed(2)}
                            </TableCell>
                            <TableCell data-testid={`text-product-stock-${product.id}`}>
                              {product.stock}
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant={product.isActive ? "secondary" : "destructive"}
                                data-testid={`badge-product-status-${product.id}`}
                              >
                                {product.isActive ? 'Active' : 'Inactive'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => handleEditProduct(product)}
                                  data-testid={`button-edit-product-${product.id}`}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => deleteProductMutation.mutate(product.id)}
                                  className="text-red-600 hover:text-red-700"
                                  data-testid={`button-delete-product-${product.id}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Users Tab */}
            <TabsContent value="users">
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle className="text-custom-gray" data-testid="text-users-title">
                    User Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {usersLoading ? (
                    <div className="h-64 bg-gray-100 rounded animate-pulse" />
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead>Joined</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.map((user) => (
                          <TableRow key={user.id} data-testid={`user-row-${user.id}`}>
                            <TableCell className="font-medium" data-testid={`text-user-name-${user.id}`}>
                              {user.name}
                            </TableCell>
                            <TableCell data-testid={`text-user-email-${user.id}`}>
                              {user.email}
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant={user.role === 'admin' ? 'destructive' : 'secondary'}
                                data-testid={`badge-user-role-${user.id}`}
                              >
                                {user.role}
                              </Badge>
                            </TableCell>
                            <TableCell data-testid={`text-user-joined-${user.id}`}>
                              {new Date(user.createdAt || '').toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Returns Tab */}
            <TabsContent value="returns">
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle className="text-custom-gray" data-testid="text-returns-title">
                    Return Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {returnsLoading ? (
                    <div className="h-64 bg-gray-100 rounded animate-pulse" />
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Return ID</TableHead>
                          <TableHead>Order ID</TableHead>
                          <TableHead>Reason</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {returns.map((returnItem) => (
                          <TableRow key={returnItem.id} data-testid={`return-row-${returnItem.id}`}>
                            <TableCell className="font-medium" data-testid={`text-return-id-${returnItem.id}`}>
                              #{returnItem.id.slice(0, 8)}
                            </TableCell>
                            <TableCell data-testid={`text-return-order-${returnItem.id}`}>
                              #{returnItem.orderId.slice(0, 8)}
                            </TableCell>
                            <TableCell className="max-w-xs truncate" data-testid={`text-return-reason-${returnItem.id}`}>
                              {returnItem.reason}
                            </TableCell>
                            <TableCell>
                              <Select
                                value={returnItem.status || "pending"}
                                onValueChange={(status) => updateReturnStatusMutation.mutate({ id: returnItem.id, status })}
                              >
                                <SelectTrigger className="w-32" data-testid={`select-return-status-${returnItem.id}`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="approved">Approved</SelectItem>
                                  <SelectItem value="declined">Declined</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell data-testid={`text-return-date-${returnItem.id}`}>
                              {new Date(returnItem.createdAt || '').toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm" data-testid={`button-view-return-${returnItem.id}`}>
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Contacts Tab */}
            <TabsContent value="contacts">
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle className="text-custom-gray" data-testid="text-contacts-title">
                    Contact Messages
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {contactsLoading ? (
                    <div className="h-64 bg-gray-100 rounded animate-pulse" />
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Subject</TableHead>
                          <TableHead>Message</TableHead>
                          <TableHead>Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {contacts.map((contact) => (
                          <TableRow key={contact.id} data-testid={`contact-row-${contact.id}`}>
                            <TableCell className="font-medium" data-testid={`text-contact-name-${contact.id}`}>
                              {contact.name}
                            </TableCell>
                            <TableCell data-testid={`text-contact-email-${contact.id}`}>
                              {contact.email}
                            </TableCell>
                            <TableCell data-testid={`text-contact-subject-${contact.id}`}>
                              {contact.subject}
                            </TableCell>
                            <TableCell className="max-w-xs truncate" data-testid={`text-contact-message-${contact.id}`}>
                              {contact.message}
                            </TableCell>
                            <TableCell data-testid={`text-contact-date-${contact.id}`}>
                              {new Date(contact.createdAt || '').toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
