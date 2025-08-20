import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import TrackingTimeline from "@/components/tracking-timeline";
import { Search, Package, Truck, MapPin } from "lucide-react";
import type { Shipment } from "@shared/schema";

export default function Tracking() {
  const [location] = useLocation();
  const [trackingId, setTrackingId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Get tracking ID from URL params
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const trackingIdFromUrl = urlParams.get('id') || '';

  // Use tracking ID from URL if available
  const activeTrackingId = trackingIdFromUrl || trackingId;

  const { data: shipment, isLoading, error } = useQuery<Shipment>({
    queryKey: ["/api/tracking", activeTrackingId],
    enabled: !!activeTrackingId,
    retry: false
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setTrackingId(searchQuery.trim());
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'preparing':
        return 'bg-yellow-100 text-yellow-800';
      case 'picked_up':
        return 'bg-blue-100 text-blue-800';
      case 'in_transit':
        return 'bg-blue-100 text-blue-800';
      case 'out_for_delivery':
        return 'bg-green-100 text-green-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatStatus = (status: string) => {
    return status.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-heading font-bold text-custom-gray mb-4">
          Track Your Order
        </h1>
        <p className="text-custom-gray max-w-2xl mx-auto">
          Enter your order ID or tracking number to get real-time updates on your shipment.
        </p>
      </div>

      {/* Search Form */}
      <Card className="border-gray-200 mb-8">
        <CardContent className="p-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <Label htmlFor="tracking-search" className="text-custom-gray">
                Order ID / Tracking Number
              </Label>
              <div className="flex gap-3 mt-2">
                <Input
                  id="tracking-search"
                  type="text"
                  placeholder="Enter your tracking ID (e.g., MR2024001, ST-456789)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1"
                />
                <Button 
                  type="submit" 
                  className="bg-black text-white hover:bg-custom-gray"
                  disabled={!searchQuery.trim()}
                >
                  <Search className="h-4 w-4 mr-2" />
                  Track Order
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Tracking Results */}
      {isLoading && (
        <Card className="border-gray-200">
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-6 bg-gray-200 rounded w-1/3"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-16 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card className="border-gray-200">
          <CardContent className="p-6 text-center">
            <Package className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-custom-gray mb-2">
              Tracking Information Not Found
            </h3>
            <p className="text-custom-gray mb-4">
              We couldn't find any tracking information for "{activeTrackingId}".
              Please check your tracking number and try again.
            </p>
            <div className="text-sm text-gray-500 space-y-1">
              <p>• Make sure you entered the correct tracking ID</p>
              <p>• Tracking information may take a few hours to appear after shipping</p>
              <p>• Contact support if you continue to have issues</p>
            </div>
          </CardContent>
        </Card>
      )}

      {shipment && (
        <div className="space-y-6">
          {/* Shipment Overview */}
          <Card className="border-gray-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-custom-gray">
                  Tracking ID: {shipment.trackingId}
                </CardTitle>
                <Badge className={getStatusColor(shipment.status)}>
                  {formatStatus(shipment.status)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <Truck className="h-5 w-5 text-custom-gray" />
                  <div>
                    <p className="text-sm text-gray-500">Courier</p>
                    <p className="font-medium text-custom-gray">{shipment.courier}</p>
                  </div>
                </div>

                {shipment.currentLocation && (
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-custom-gray" />
                    <div>
                      <p className="text-sm text-gray-500">Current Location</p>
                      <p className="font-medium text-custom-gray">{shipment.currentLocation}</p>
                    </div>
                  </div>
                )}

                {shipment.estimatedDelivery && (
                  <div className="flex items-center gap-3">
                    <Package className="h-5 w-5 text-custom-gray" />
                    <div>
                      <p className="text-sm text-gray-500">Expected Delivery</p>
                      <p className="font-medium text-custom-gray">
                        {new Date(shipment.estimatedDelivery).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {shipment.status === 'delivered' && shipment.actualDelivery && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-green-800 mb-1">
                    <Package className="h-4 w-4" />
                    <span className="font-medium">Delivered Successfully!</span>
                  </div>
                  <p className="text-sm text-green-700">
                    Your order was delivered on {new Date(shipment.actualDelivery).toLocaleDateString()} 
                    at {new Date(shipment.actualDelivery).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tracking Timeline */}
          <Card className="border-gray-200">
            <CardHeader>
              <CardTitle className="text-custom-gray">Tracking History</CardTitle>
            </CardHeader>
            <CardContent>
              <TrackingTimeline shipment={shipment} />
            </CardContent>
          </Card>

          {/* Helpful Information */}
          <Card className="border-gray-200">
            <CardHeader>
              <CardTitle className="text-custom-gray">Need Help?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm text-custom-gray space-y-2">
                <p>
                  <strong>Delivery Issues:</strong> If there are any problems with delivery, 
                  our courier partner will contact you directly.
                </p>
                <p>
                  <strong>Address Changes:</strong> Contact us immediately if you need to 
                  change the delivery address.
                </p>
                <p>
                  <strong>Missing Package:</strong> If your package shows as delivered but 
                  you haven't received it, please contact our support team.
                </p>
              </div>
              <div className="pt-2">
                <Button variant="outline" className="border-custom-gray text-custom-gray hover:bg-custom-gray hover:text-white">
                  Contact Support
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
