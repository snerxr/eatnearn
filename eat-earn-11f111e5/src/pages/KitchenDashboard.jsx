import React, { useState, useEffect } from "react";
import { User, Delivery, Subscription, MealPlan, DeliveryBatch } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ChefHat, 
  Clock, 
  CheckCircle,
  Users,
  Utensils,
  Package,
  Truck,
  Calendar,
  Shield,
  Plus,
  UserCheck
} from "lucide-react";
import { format, isToday } from "date-fns";
import { groupBy } from "lodash";
import { createPageUrl } from "@/utils";

export default function KitchenDashboard() {
  const [user, setUser] = useState(null);
  const [deliveries, setDeliveries] = useState([]);
  const [batches, setBatches] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [selectedDeliveries, setSelectedDeliveries] = useState([]);

  useEffect(() => {
    loadKitchenData();
  }, []);

  const loadKitchenData = async () => {
    try {
      const userData = await User.me();
      if (userData.role !== 'admin') {
        window.location.href = createPageUrl("Dashboard");
        return;
      }
      setUser(userData);

      // Get today's deliveries and batches
      const todayDate = format(new Date(), 'yyyy-MM-dd');
      const [todayDeliveries, todayBatches, allDrivers] = await Promise.all([
        Delivery.filter({ delivery_date: todayDate }),
        DeliveryBatch.filter({ batch_date: todayDate }),
        User.filter({ user_type: 'driver' })
      ]);
      
      setDeliveries(todayDeliveries);
      setBatches(todayBatches);
      setDrivers(allDrivers);
    } catch (error) {
      console.log("Error loading kitchen data:", error);
    }
    setLoading(false);
  };

  const createBatch = async (driverID, deliveryIds, batchName) => {
    try {
      const newBatch = await DeliveryBatch.create({
        batch_name: batchName,
        driver_id: driverID,
        batch_date: format(new Date(), 'yyyy-MM-dd'),
        delivery_ids: deliveryIds,
        status: 'preparing',
        estimated_time: '2-3 hours'
      });

      // Update deliveries to reference the batch
      for (const deliveryId of deliveryIds) {
        await Delivery.update(deliveryId, { 
          status: 'preparing',
          driver_id: driverID,
          batch_id: newBatch.id
        });
      }

      await loadKitchenData();
      setShowBatchModal(false);
      setSelectedDeliveries([]);
    } catch (error) {
      alert("Error creating batch. Please try again.");
    }
  };

  const markBatchReady = async (batchId) => {
    setUpdating(batchId);
    try {
      await DeliveryBatch.update(batchId, { status: 'ready_for_pickup' });
      
      // Update all deliveries in batch to out_for_delivery
      const batch = batches.find(b => b.id === batchId);
      if (batch) {
        for (const deliveryId of batch.delivery_ids) {
          await Delivery.update(deliveryId, { status: 'out_for_delivery' });
        }
      }
      
      await loadKitchenData();
    } catch (error) {
      alert("Error updating batch status.");
    }
    setUpdating(null);
  };

  const getUnbatchedDeliveries = () => {
    return deliveries.filter(d => 
      d.status === 'scheduled' && 
      !batches.some(b => b.delivery_ids.includes(d.id))
    );
  };

  const getDriverName = (driverId) => {
    const driver = drivers.find(d => d.id === driverId);
    return driver ? driver.full_name : 'Unknown Driver';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-orange-50 p-4 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-orange-50 p-4 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <Shield className="w-16 h-16 mx-auto mb-4 text-red-500" />
            <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-6">Kitchen admin access required</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const unbatchedDeliveries = getUnbatchedDeliveries();

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-orange-50 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            Kitchen Batch Manager 👨‍🍳
          </h1>
          <p className="text-gray-600">Organize deliveries into driver batches</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100">Today's Orders</p>
                  <p className="text-3xl font-bold">{deliveries.length}</p>
                </div>
                <Calendar className="w-10 h-10 text-orange-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100">Active Batches</p>
                  <p className="text-3xl font-bold">{batches.length}</p>
                </div>
                <Package className="w-10 h-10 text-yellow-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-100">Unbatched Orders</p>
                  <p className="text-3xl font-bold">{unbatchedDeliveries.length}</p>
                </div>
                <ChefHat className="w-10 h-10 text-emerald-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100">Available Drivers</p>
                  <p className="text-3xl font-bold">{drivers.length}</p>
                </div>
                <Truck className="w-10 h-10 text-blue-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Active Batches */}
        <Card className="shadow-lg border-0 bg-white/90 backdrop-blur-sm mb-6">
          <CardHeader className="border-b border-gray-100">
            <CardTitle className="text-xl font-bold">Active Delivery Batches</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {batches.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {batches.map((batch) => (
                  <Card key={batch.id} className="border border-gray-200">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{batch.batch_name}</CardTitle>
                        <Badge className={
                          batch.status === 'preparing' ? 'bg-orange-100 text-orange-700' :
                          batch.status === 'ready_for_pickup' ? 'bg-emerald-100 text-emerald-700' :
                          batch.status === 'picked_up' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-700'
                        }>
                          {batch.status.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <UserCheck className="w-4 h-4" />
                        <span>{getDriverName(batch.driver_id)}</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 mb-4">
                        <p className="text-sm text-gray-600">
                          📦 {batch.delivery_ids.length} deliveries
                        </p>
                        <p className="text-sm text-gray-600">
                          ⏱️ Est. Time: {batch.estimated_time}
                        </p>
                      </div>
                      
                      {batch.status === 'preparing' && (
                        <Button
                          onClick={() => markBatchReady(batch.id)}
                          disabled={updating === batch.id}
                          size="sm"
                          className="w-full bg-emerald-500 hover:bg-emerald-600"
                        >
                          {updating === batch.id ? (
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                          ) : (
                            <CheckCircle className="w-3 h-3 mr-2" />
                          )}
                          Mark Ready for Pickup
                        </Button>
                      )}
                      
                      {batch.status === 'ready_for_pickup' && (
                        <div className="text-center p-2 bg-emerald-50 rounded text-emerald-700">
                          ✅ Ready for driver pickup
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">No batches created yet</h3>
                <p className="text-gray-500">Create batches from unbatched orders below</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Unbatched Orders */}
        <Card className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="border-b border-gray-100">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-bold">Unbatched Orders</CardTitle>
              {unbatchedDeliveries.length > 0 && (
                <Button
                  onClick={() => setShowBatchModal(true)}
                  className="bg-emerald-500 hover:bg-emerald-600"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Batch
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {unbatchedDeliveries.length > 0 ? (
              <div className="space-y-3">
                {unbatchedDeliveries.map((delivery) => (
                  <div key={delivery.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">Order #{delivery.subscription_id.slice(-6)}</p>
                      <p className="text-sm text-gray-600">
                        📍 {delivery.delivery_address.street}, {delivery.delivery_address.city}
                      </p>
                    </div>
                    <Badge variant="outline">Unbatched</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <CheckCircle className="w-16 h-16 mx-auto text-emerald-500 mb-4" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">All orders batched!</h3>
                <p className="text-gray-500">All today's orders have been assigned to batches</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Create Batch Modal */}
        {showBatchModal && (
          <CreateBatchModal
            unbatchedDeliveries={unbatchedDeliveries}
            drivers={drivers}
            onCreateBatch={createBatch}
            onClose={() => setShowBatchModal(false)}
          />
        )}
      </div>
    </div>
  );
}

// Create Batch Modal Component
function CreateBatchModal({ unbatchedDeliveries, drivers, onCreateBatch, onClose }) {
  const [selectedDriver, setSelectedDriver] = useState('');
  const [selectedDeliveries, setSelectedDeliveries] = useState([]);
  const [batchName, setBatchName] = useState('');

  const handleDeliveryToggle = (deliveryId) => {
    setSelectedDeliveries(prev => 
      prev.includes(deliveryId) 
        ? prev.filter(id => id !== deliveryId)
        : [...prev, deliveryId]
    );
  };

  const handleCreateBatch = () => {
    if (!selectedDriver || selectedDeliveries.length === 0 || !batchName) {
      alert("Please fill all required fields");
      return;
    }
    onCreateBatch(selectedDriver, selectedDeliveries, batchName);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl bg-white max-h-[80vh] overflow-y-auto">
        <CardHeader className="border-b">
          <CardTitle className="text-xl font-bold">Create Delivery Batch</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {/* Batch Name */}
            <div>
              <label className="block text-sm font-medium mb-2">Batch Name</label>
              <input
                type="text"
                value={batchName}
                onChange={(e) => setBatchName(e.target.value)}
                placeholder="e.g., Morning Batch A"
                className="w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>

            {/* Driver Selection */}
            <div>
              <label className="block text-sm font-medium mb-2">Assign Driver</label>
              <select
                value={selectedDriver}
                onChange={(e) => setSelectedDriver(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg"
              >
                <option value="">Select a driver...</option>
                {drivers.map((driver) => (
                  <option key={driver.id} value={driver.id}>
                    {driver.full_name} ({driver.email})
                  </option>
                ))}
              </select>
            </div>

            {/* Delivery Selection */}
            <div>
              <label className="block text-sm font-medium mb-2">Select Deliveries</label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {unbatchedDeliveries.map((delivery) => (
                  <div key={delivery.id} className="flex items-center gap-3 p-2 border rounded-lg">
                    <input
                      type="checkbox"
                      checked={selectedDeliveries.includes(delivery.id)}
                      onChange={() => handleDeliveryToggle(delivery.id)}
                      className="h-4 w-4"
                    />
                    <div className="flex-1">
                      <p className="font-medium">Order #{delivery.subscription_id.slice(-6)}</p>
                      <p className="text-sm text-gray-600">
                        📍 {delivery.delivery_address.street}, {delivery.delivery_address.city}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleCreateBatch}
              disabled={!selectedDriver || selectedDeliveries.length === 0 || !batchName}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600"
            >
              Create Batch ({selectedDeliveries.length} orders)
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}