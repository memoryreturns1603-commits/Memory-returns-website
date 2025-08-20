import { Check, Clock, Truck, Package, Home } from "lucide-react";
import type { Shipment } from "@shared/schema";

interface TrackingTimelineProps {
  shipment: Shipment;
  isAdmin?: boolean;
}

interface TimelineEvent {
  status: string;
  title: string;
  description: string;
  timestamp: Date;
  icon: React.ComponentType<{ className?: string }>;
  completed: boolean;
  current: boolean;
}

export default function TrackingTimeline({ shipment, isAdmin = false }: TrackingTimelineProps) {
  const getTimelineEvents = (): TimelineEvent[] => {
    const events: TimelineEvent[] = [
      {
        status: "preparing",
        title: "Order Confirmed",
        description: "Your order has been confirmed and is being prepared.",
        timestamp: shipment.createdAt || new Date(),
        icon: Check,
        completed: true,
        current: false,
      },
      {
        status: "picked_up",
        title: "Package Prepared",
        description: `Your package is ready and handed over to ${shipment.courier}.`,
        timestamp: shipment.createdAt || new Date(),
        icon: Package,
        completed: ["picked_up", "in_transit", "out_for_delivery", "delivered"].includes(shipment.status),
        current: shipment.status === "picked_up",
      },
      {
        status: "in_transit",
        title: "In Transit",
        description: shipment.currentLocation 
          ? `Package is at ${shipment.currentLocation}` 
          : "Package is on its way to the distribution center.",
        timestamp: shipment.updatedAt || new Date(),
        icon: Truck,
        completed: ["in_transit", "out_for_delivery", "delivered"].includes(shipment.status),
        current: shipment.status === "in_transit",
      },
      {
        status: "out_for_delivery",
        title: "Out for Delivery",
        description: "Package is out for delivery and will arrive soon.",
        timestamp: shipment.estimatedDelivery || new Date(),
        icon: Truck,
        completed: ["out_for_delivery", "delivered"].includes(shipment.status),
        current: shipment.status === "out_for_delivery",
      },
      {
        status: "delivered",
        title: "Delivered",
        description: "Package has been delivered successfully.",
        timestamp: shipment.actualDelivery || shipment.estimatedDelivery || new Date(),
        icon: Home,
        completed: shipment.status === "delivered",
        current: shipment.status === "delivered",
      },
    ];

    return events;
  };

  const events = getTimelineEvents();

  return (
    <div className="space-y-4">
      {events.map((event, index) => (
        <div key={event.status} className="flex items-start">
          <div className="flex-shrink-0 relative">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                event.completed
                  ? "bg-green-100"
                  : event.current
                  ? "bg-blue-100"
                  : "bg-gray-100"
              }`}
            >
              <event.icon
                className={`h-5 w-5 ${
                  event.completed
                    ? "text-green-600"
                    : event.current
                    ? "text-blue-600"
                    : "text-gray-400"
                }`}
              />
            </div>
            {index < events.length - 1 && (
              <div
                className={`absolute top-10 left-5 w-0.5 h-6 ${
                  event.completed ? "bg-green-200" : "bg-gray-200"
                }`}
              />
            )}
          </div>
          <div className="ml-4 flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <p
                className={`font-medium ${
                  event.completed || event.current
                    ? "text-custom-gray"
                    : "text-gray-400"
                }`}
              >
                {event.title}
              </p>
              <p className="text-sm text-gray-500">
                {event.timestamp.toLocaleDateString()} at{" "}
                {event.timestamp.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
            <p
              className={`text-sm mt-1 ${
                event.completed || event.current
                  ? "text-custom-gray"
                  : "text-gray-400"
              }`}
            >
              {event.description}
            </p>
            
            {/* Admin-only distribution path details */}
            {isAdmin && event.status === "in_transit" && shipment.distributionPath && (
              <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-custom-gray mb-2">
                  Distribution Path (Admin View)
                </h4>
                <div className="space-y-1">
                  {(shipment.distributionPath as any[]).map((path, idx) => (
                    <div key={idx} className="text-xs text-gray-600 flex justify-between">
                      <span>{path.location}</span>
                      <span>{new Date(path.timestamp).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
