import React, { useState, useEffect } from "react";
import { User, Delivery, DeliveryBatch } from "@/api/entities";
import { UploadFile } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Truck,
  MapPin,
  Camera,
  Navigation,
  Clock,
  CheckCircle,
  Shield,
  Route,
  Map,
  ExternalLink,
  Package
} from "lucide-react";
import { format } from "date-fns";
import { createPageUrl } from "@/utils";

export default function DriverDashboard() {
  const [user, setUser] = useState(null);
  const [myBatches, setMyBatches] = useState([]);
  const [batchDeliveries, setBatchDeliveries] = useState({});
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [showMap, setShowMap] = useState({});

  useEffect(() => {
    loadDriverData();
  }, []);

  const loadDriverData = async () => {
    try {
      const userData = await User.me();
      if (userData.user_type !== 'driver') {
        window.location.href = createPageUrl("Dashboard");
        return;
      }
      setUser(userData);

      // Get batches assigned to this driver
      const todayDate = format(new Date(), 'yyyy-MM-dd');
      const driverBatches = await DeliveryBatch.filter({ 
        driver_id: userData.id,
        batch_date: todayDate,
        status__in: ['ready_for_pickup', 'picked_up']
      });
      
      setMyBatches(driverBatches);

      // Get deliveries for each batch
      const deliveriesMap = {};
      for (const batch of driverBatches) {
        const deliveries = await Promise.all(
          batch.delivery_ids.map(id => Delivery.get(id))
        );
        deliveriesMap[batch.id] = deliveries;
      }
      setBatchDeliveries(deliveriesMap);

    } catch (error) {
      console.log("Error loading driver data:", error);
    }
    setLoading(false);
  };

  const pickupBatch = async (batchId) => {
    setUpdating(batchId);
    try {
      await DeliveryBatch.update(batchId, { 
        status: 'picked_up',
        pickup_time: new Date().toLocaleTimeString()
      });
      await loadDriverData();
    } catch (error) {
      alert("Error picking up batch. Please try again.");
    }
    setUpdating(null);
  };

  const confirmDelivery = async (deliveryId, file, batchId) => {
    if (!file) {
      alert("Please select a photo to upload.");
      return;
    }
    setUpdating(`${batchId}_${deliveryId}`);

    try {
      const { file_url } = await UploadFile({ file });
      
      await Delivery.update(deliveryId, { 
        status: 'delivered',
        proof_of_delivery_url: file_url,
        actual_delivery_time: new Date().toLocaleTimeString()
      });

      // Check if all deliveries in batch are completed
      const batch = myBatches.find(b => b.id === batchId);
      const deliveries = batchDeliveries[batchId];
      const completedCount = deliveries.filter(d => 
        d.id === deliveryId || d.status === 'delivered'
      ).length;

      if (completedCount === batch.delivery_ids.length) {
        await DeliveryBatch.update(batchId, { status: 'completed' });
      }

      await loadDriverData();
      alert("Delivery confirmed successfully!");
    } catch (error) {
      console.error("Error confirming delivery:", error);
      alert("Failed to confirm delivery. Please try again.");
    }
    setUpdating(null);
  };

  const openBatchRoute = (batchId) => {
    const deliveries = batchDeliveries[batchId] || [];
    if (deliveries.length === 0) return;
    
    const waypoints = deliveries.map(delivery => {
      const addr = delivery.delivery_address;
      return `${addr.street}, ${addr.city}, ${addr.province} ${addr.postal_code}`;
    });
    
    let mapsUrl = "https://www.google.com/maps/dir/";
    if (waypoints.length === 1) {
      mapsUrl += `?api=1&destination=${encodeURIComponent(waypoints[0])}`;
    } else {
      const destination = waypoints[0];
      const intermediateWaypoints = waypoints.slice(1);
      mapsUrl += `?api=1&destination=${encodeURIComponent(destination)}`;
      if (intermediateWaypoints.length > 0) {
        mapsUrl += `&waypoints=${encodeURIComponent(intermediateWaypoints.join('|'))}`;
      }
      mapsUrl += "&travelmode=driving&optimize=true";
    }
    
    window.open(mapsUrl, '_blank');
  };

  const openSingleNavigation = (address) => {
    const addressString = `${address.street}, ${address.city}, ${address.province} ${address.postal_code}`;
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addressString)}`;
    window.open(mapsUrl, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-orange-50 p-4 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (!user || user.user_type !== 'driver') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-orange-50 p-4 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <Shield className="w-16 h-16 mx-auto mb-4 text-red-500" />
            <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-6">Driver access required</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-orange-50 p-4 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            My Delivery Batches 🚚
          </h1>
          <p className="text-gray-600">
            {myBatches.length} batches assigned • {myBatches.reduce((sum, b) => sum + b.delivery_ids.length, 0)} total deliveries
          </p>
        </div>

        <div className="space-y-6">
          {myBatches.length > 0 ? (
            myBatches.map((batch) => (
              <Card key={batch.id} className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
                <CardHeader className="border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl font-bold">{batch.batch_name}</CardTitle>
                      <p className="text-sm text-gray-600">
                        {batch.delivery_ids.length} deliveries • Est. {batch.estimated_time}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={
                        batch.status === 'ready_for_pickup' ? 'bg-emerald-100 text-emerald-700' :
                        batch.status === 'picked_up' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }>
                        {batch.status.replace(/_/g, ' ')}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-6">
                  {/* Batch Actions */}
                  <div className="flex gap-3 mb-6">
                    {batch.status === 'ready_for_pickup' && (
                      <Button
                        onClick={() => pickupBatch(batch.id)}
                        disabled={updating === batch.id}
                        className="bg-emerald-500 hover:bg-emerald-600"
                      >
                        {updating === batch.id ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        ) : (
                          <Package className="w-4 h-4 mr-2" />
                        )}
                        Pick Up Batch
                      </Button>
                    )}
                    
                    {batch.status === 'picked_up' && (
                      <>
                        <Button
                          onClick={() => openBatchRoute(batch.id)}
                          className="bg-blue-500 hover:bg-blue-600"
                        >
                          <Route className="w-4 h-4 mr-2" />
                          Open Route ({batch.delivery_ids.length} stops)
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setShowMap(prev => ({...prev, [batch.id]: !prev[batch.id]}))}
                        >
                          <Map className="w-4 h-4 mr-2" />
                          {showMap[batch.id] ? 'Hide Map' : 'Show Map'}
                        </Button>
                      </>
                    )}
                  </div>

                  {/* Embedded Map */}
                  {showMap[batch.id] && batch.status === 'picked_up' && (
                    <div className="mb-6">
                      <Card className="border border-gray-200">
                        <CardContent className="p-0">
                          <div className="w-full h-96 rounded overflow-hidden">
                            <iframe
                              src={`https://maps.google.com/maps?q=${batchDeliveries[batch.id]?.[0]?.delivery_address.city || 'Toronto'}, ON&output=embed&z=12`}
                              width="100%"
                              height="100%"
                              style={{ border: 0 }}
                              allowFullScreen=""
                              loading="lazy"
                              referrerPolicy="no-referrer-when-downgrade"
                              title={`${batch.batch_name} Map`}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {/* Deliveries in Batch */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-lg">Deliveries in this batch:</h4>
                    {(batchDeliveries[batch.id] || []).map((delivery, index) => (
                      <div key={delivery.id} className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-medium">Order #{delivery.subscription_id.slice(-6)}</p>
                              <p className="text-sm text-gray-600">
                                📍 {delivery.delivery_address.street}, {delivery.delivery_address.city}
                              </p>
                            </div>
                          </div>
                          <Badge className={
                            delivery.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                          }>
                            {delivery.status === 'delivered' ? '✅ Delivered' : 'Pending'}
                          </Badge>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openSingleNavigation(delivery.delivery_address)}
                            className="flex-1"
                          >
                            <Navigation className="w-3 h-3 mr-2" />
                            Navigate
                          </Button>
                          
                          {delivery.status !== 'delivered' && batch.status === 'picked_up' && (
                            <Button
                              asChild
                              size="sm"
                              className="flex-1 bg-emerald-500 hover:bg-emerald-600 cursor-pointer"
                              disabled={updating === `${batch.id}_${delivery.id}`}
                            >
                              <label htmlFor={`delivery-photo-${batch.id}-${delivery.id}`}>
                                {updating === `${batch.id}_${delivery.id}` ? (
                                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                                ) : (
                                  <Camera className="w-3 h-3 mr-2" />
                                )}
                                {updating === `${batch.id}_${delivery.id}` ? 'Confirming...' : 'Take Photo & Confirm'}
                                <input
                                  id={`delivery-photo-${batch.id}-${delivery.id}`}
                                  type="file"
                                  accept="image/*"
                                  capture="environment"
                                  className="hidden"
                                  onChange={(e) => confirmDelivery(delivery.id, e.target.files[0], batch.id)}
                                />
                              </label>
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
              <CardContent className="p-8 text-center">
                <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No batches assigned</h3>
                <p className="text-gray-500">Wait for the kitchen to prepare and assign delivery batches to you.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}