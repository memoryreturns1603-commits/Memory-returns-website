import { useState, useRef, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { RotateCw, Crop, Upload, Download } from "lucide-react";

interface CustomizationSettings {
  zoom: number;
  positionX: number;
  positionY: number;
  rotation: number;
}

interface ProductOption {
  id: string;
  name: string;
  sizes: { size: string; price: number }[];
}

interface CustomOrderDesignerProps {
  onOrderCreate: (orderData: any) => void;
}

const productOptions: ProductOption[] = [
  {
    id: "photo-frame-wood",
    name: "Photo Frame - Wood",
    sizes: [
      { size: '8x10"', price: 849 },
      { size: '11x14"', price: 1249 },
      { size: '16x20"', price: 1899 },
    ],
  },
  {
    id: "photo-frame-glass",
    name: "Photo Frame - Glass", 
    sizes: [
      { size: '8x10"', price: 649 },
      { size: '11x14"', price: 949 },
      { size: '16x20"', price: 1399 },
    ],
  },
  {
    id: "canvas-print",
    name: "Canvas Print",
    sizes: [
      { size: '12x16"', price: 1099 },
      { size: '16x20"', price: 1599 },
      { size: '20x24"', price: 2199 },
    ],
  },
  {
    id: "metal-print",
    name: "Metal Print",
    sizes: [
      { size: '8x10"', price: 1299 },
      { size: '11x14"', price: 1899 },
      { size: '16x20"', price: 2699 },
    ],
  },
];

export default function CustomOrderDesigner({ onOrderCreate }: CustomOrderDesignerProps) {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [specialInstructions, setSpecialInstructions] = useState<string>("");
  const [customization, setCustomization] = useState<CustomizationSettings>({
    zoom: 100,
    positionX: 0,
    positionY: 0,
    rotation: 0,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  const uploadImageMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('image', file);
      const response = await apiRequest("POST", "/api/upload", formData);
      return response.json();
    }
  });

  const handleImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    files.forEach(file => {
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select images under 10MB each",
          variant: "destructive",
        });
        return;
      }

      setUploadedFiles(prev => [...prev, file]);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        if (!uploadedImage) {
          setUploadedImage(e.target?.result as string);
        }
      };
      reader.readAsDataURL(file);
    });
  }, [toast, uploadedImage]);

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const input = fileInputRef.current;
      if (input) {
        const dt = new DataTransfer();
        dt.items.add(file);
        input.files = dt.files;
        handleImageUpload({ target: input } as any);
      }
    }
  }, [handleImageUpload]);

  const resetCustomization = () => {
    setCustomization({
      zoom: 100,
      positionX: 0,
      positionY: 0,
      rotation: 0,
    });
  };

  const cropImage = () => {
    // Simple crop implementation - in a real app, you'd want a more sophisticated crop tool
    setCustomization(prev => ({ ...prev, zoom: Math.min(prev.zoom + 20, 200) }));
  };

  const rotateImage = () => {
    setCustomization(prev => ({ ...prev, rotation: (prev.rotation + 90) % 360 }));
  };

  const getSelectedProductOption = () => {
    return productOptions.find(p => p.id === selectedProduct);
  };

  const getSelectedSizePrice = () => {
    const product = getSelectedProductOption();
    if (!product) return 0;
    const size = product.sizes.find(s => s.size === selectedSize);
    return size?.price || 0;
  };

  const handleCreateOrder = async () => {
    if (!uploadedFiles.length || !selectedProduct || !selectedSize) {
      toast({
        title: "Missing information",
        description: "Please upload at least one image and select product and size",
        variant: "destructive",
      });
      return;
    }

    try {
      // Upload all images first
      const uploadPromises = uploadedFiles.map(file => uploadImageMutation.mutateAsync(file));
      const uploadResults = await Promise.all(uploadPromises);
      const imageUrls = uploadResults.map(result => result.url);

      const formData = new FormData();
      formData.append('productType', selectedProduct);
      formData.append('specifications', JSON.stringify({
        product: getSelectedProductOption()?.name,
        size: selectedSize,
        customization,
        specialInstructions
      }));
      formData.append('estimatedPrice', getSelectedSizePrice().toString());
      
      // Append all uploaded files
      uploadedFiles.forEach((file, index) => {
        formData.append('images', file);
      });

      const response = await apiRequest("POST", "/api/custom-orders", formData);
      const order = await response.json();
      
      onOrderCreate(order);
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to create custom order",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Panel - Controls */}
      <div className="space-y-6">
        {/* Image Upload */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-custom-gray mb-4">1. Upload Your Photo</h3>
            
            {!uploadedImage ? (
              <div
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-custom-gray transition-colors cursor-pointer"
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="mx-auto h-12 w-12 text-custom-gray mb-4" />
                <p className="text-custom-gray mb-2">Drag and drop your image here, or click to browse</p>
                <p className="text-sm text-gray-500">Supports JPG, PNG up to 10MB</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                <Button className="mt-4 bg-black text-white hover:bg-custom-gray">
                  Choose File
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={uploadedImage}
                    alt="Uploaded preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    setUploadedImage(null);
                    resetCustomization();
                  }}
                  className="w-full"
                >
                  Upload Different Image
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Product Selection */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-custom-gray mb-4">2. Choose Product & Size</h3>
            
            <div className="space-y-4">
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger>
                  <SelectValue placeholder="Select product type" />
                </SelectTrigger>
                <SelectContent>
                  {productOptions.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedProduct && (
                <div className="grid grid-cols-1 gap-3">
                  {getSelectedProductOption()?.sizes.map((size) => (
                    <Button
                      key={size.size}
                      variant={selectedSize === size.size ? "default" : "outline"}
                      className={`justify-between ${
                        selectedSize === size.size
                          ? "bg-black text-white"
                          : "border-gray-300 hover:border-custom-gray"
                      }`}
                      onClick={() => setSelectedSize(size.size)}
                    >
                      <span>{size.size}</span>
                      <span>₹{size.price}</span>
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Special Instructions */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-custom-gray mb-4">3. Special Instructions</h3>
            <div className="space-y-4">
              <Label htmlFor="instructions">Add any special instructions for your custom order</Label>
              <Textarea
                id="instructions"
                placeholder="Enter specific requirements, color preferences, text to add, etc."
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                className="min-h-[100px]"
                data-testid="textarea-special-instructions"
              />
            </div>
          </CardContent>
        </Card>

        {/* Image Editing Tools */}
        {uploadedImage && (
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-custom-gray mb-4">4. Adjust Your Image</h3>
              
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={cropImage}
                    className="flex items-center gap-2"
                  >
                    <Crop className="h-4 w-4" />
                    Crop
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={rotateImage}
                    className="flex items-center gap-2"
                  >
                    <RotateCw className="h-4 w-4" />
                    Rotate
                  </Button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-sm text-custom-gray mb-2">
                      Zoom: {customization.zoom}%
                    </label>
                    <Slider
                      value={[customization.zoom]}
                      onValueChange={([value]) =>
                        setCustomization(prev => ({ ...prev, zoom: value }))
                      }
                      min={50}
                      max={200}
                      step={10}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-custom-gray mb-2">
                      Position X: {customization.positionX}
                    </label>
                    <Slider
                      value={[customization.positionX]}
                      onValueChange={([value]) =>
                        setCustomization(prev => ({ ...prev, positionX: value }))
                      }
                      min={-50}
                      max={50}
                      step={5}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-custom-gray mb-2">
                      Position Y: {customization.positionY}
                    </label>
                    <Slider
                      value={[customization.positionY]}
                      onValueChange={([value]) =>
                        setCustomization(prev => ({ ...prev, positionY: value }))
                      }
                      min={-50}
                      max={50}
                      step={5}
                      className="w-full"
                    />
                  </div>
                </div>

                <Button
                  variant="outline"
                  onClick={resetCustomization}
                  className="w-full"
                >
                  Reset Adjustments
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Right Panel - Preview */}
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-custom-gray mb-4">Live Preview</h3>
            
            <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center relative overflow-hidden">
              {uploadedImage ? (
                <div
                  className="relative w-full h-full flex items-center justify-center"
                  style={{
                    transform: `scale(${customization.zoom / 100}) translateX(${customization.positionX}px) translateY(${customization.positionY}px) rotate(${customization.rotation}deg)`,
                  }}
                >
                  <img
                    src={uploadedImage}
                    alt="Preview"
                    className="max-w-full max-h-full object-contain rounded"
                  />
                </div>
              ) : (
                <div className="text-gray-400 text-center">
                  <Upload className="mx-auto h-12 w-12 mb-2" />
                  <p>Upload an image to see preview</p>
                </div>
              )}
              
              {/* Frame overlay based on product type */}
              {selectedProduct === "photo-frame-wood" && (
                <div className="absolute inset-4 border-8 border-amber-800 rounded-lg pointer-events-none" />
              )}
              {selectedProduct === "photo-frame-glass" && (
                <div className="absolute inset-4 border-4 border-gray-300 rounded pointer-events-none shadow-inner" />
              )}
            </div>
            
            {selectedProduct && selectedSize && (
              <p className="text-center text-sm text-custom-gray mt-4">
                {getSelectedProductOption()?.name} ({selectedSize}) - ₹{getSelectedSizePrice()}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Order Summary */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-custom-gray mb-4">Order Summary</h3>
            
            <div className="space-y-3">
              {selectedProduct && selectedSize ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-custom-gray">
                      {getSelectedProductOption()?.name} ({selectedSize})
                    </span>
                    <span>₹{getSelectedSizePrice()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-custom-gray">Custom Photo Upload</span>
                    <span>Free</span>
                  </div>
                  <div className="flex justify-between border-t pt-3">
                    <span className="font-semibold text-custom-gray">Total</span>
                    <span className="font-bold text-black">₹{getSelectedSizePrice()}</span>
                  </div>
                </>
              ) : (
                <p className="text-gray-500 text-center">Select product and size to see pricing</p>
              )}
            </div>
            
            <Button
              className="w-full mt-4 bg-black text-white hover:bg-custom-gray"
              onClick={handleCreateOrder}
              disabled={!uploadedImage || !selectedProduct || !selectedSize}
            >
              Create Custom Order
            </Button>
          </CardContent>
        </Card>

        {/* Hidden canvas for image processing */}
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}
