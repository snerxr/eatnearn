import React, { useState, useEffect } from "react";
import { User, Subscription, MealPlan } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  MapPin, 
  Edit, 
  Pause, 
  Play,
  X,
  Check,
  Utensils,
  AlertTriangle,
  RefreshCw,
  CreditCard,
  DollarSign
} from "lucide-react";
import { format, addDays, addMonths } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

export default function MySubscriptions() {
  const [user, setUser] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [mealPlans, setMealPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingAddress, setEditingAddress] = useState(null);
  const [newAddress, setNewAddress] = useState({});
  const [confirmCancel, setConfirmCancel] = useState(null);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const loadSubscriptions = async () => {
    try {
      const userData = await User.me();
      setUser(userData);

      const userSubscriptions = await Subscription.filter({ user_id: userData.id }, '-created_date');
      setSubscriptions(userSubscriptions);

      const plans = await MealPlan.list();
      setMealPlans(plans);
    } catch (error) {
      console.log("Error loading subscriptions:", error);
    }
    setLoading(false);
  };

  const handleUpdateAddress = async (subscriptionId) => {
    setUpdating(subscriptionId);
    try {
      await Subscription.update(subscriptionId, {
        delivery_address: newAddress
      });
      await loadSubscriptions();
      setEditingAddress(null);
      setNewAddress({});
    } catch (error) {
      alert("Error updating address. Please try again.");
    }
    setUpdating(null);
  };

  const handleToggleAutoRenewal = async (subscriptionId, currentAutoRenewal) => {
    setUpdating(subscriptionId);
    try {
      await Subscription.update(subscriptionId, {
        auto_renewal: !currentAutoRenewal
      });
      await loadSubscriptions();
    } catch (error) {
      alert("Error updating auto-renewal. Please try again.");
    }
    setUpdating(null);
  };

  const handlePauseSubscription = async (subscriptionId) => {
    setUpdating(subscriptionId);
    try {
      await Subscription.update(subscriptionId, {
        status: 'paused'
      });
      await loadSubscriptions();
    } catch (error) {
      alert("Error pausing subscription. Please try again.");
    }
    setUpdating(null);
  };

  const handleResumeSubscription = async (subscriptionId) => {
    setUpdating(subscriptionId);
    try {
      await Subscription.update(subscriptionId, {
        status: 'active'
      });
      await loadSubscriptions();
    } catch (error) {
      alert("Error resuming subscription. Please try again.");
    }
    setUpdating(null);
  };

  const handleCancelSubscription = async (subscriptionId) => {
    setUpdating(subscriptionId);
    try {
      // Cancel the subscription
      await Subscription.update(subscriptionId, {
        status: 'cancelled',
        auto_renewal: false
      });

      // Update user's commission eligibility
      await User.updateMyUserData({
        commission_eligible: false,
        last_subscription_cancelled_date: new Date().toISOString().split('T')[0]
      });

      await loadSubscriptions();
      setConfirmCancel(null);
      
      // Show warning about commission impact
      alert("Subscription cancelled successfully. Please note: You will no longer receive commissions from your referrals, but your referrals will continue to earn their commissions normally.");
    } catch (error) {
      alert("Error cancelling subscription. Please try again.");
    }
    setUpdating(null);
  };

  const getMealPlanName = (mealPlanId) => {
    const plan = mealPlans.find(p => p.id === mealPlanId);
    return plan ? plan.name : 'Unknown Plan';
  };

  const getMealPlanInfo = (mealPlanId) => {
    const plan = mealPlans.find(p => p.id === mealPlanId);
    return plan || { duration: 'monthly', price: 0 };
  };

  const startEditAddress = (subscription) => {
    setEditingAddress(subscription.id);
    setNewAddress(subscription.delivery_address || {
      street: '',
      city: '',
      postal_code: '',
      province: ''
    });
  };

  const getNextBillingInfo = (subscription) => {
    const plan = getMealPlanInfo(subscription.meal_plan_id);
    const endDate = new Date(subscription.end_date);
    const nextBillingDate = plan.duration === 'weekly' 
      ? addDays(endDate, 1) 
      : addMonths(endDate, 0);
    
    return {
      date: format(nextBillingDate, 'MMM d, yyyy'),
      amount: subscription.plan_amount // No setup fee for renewals
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-orange-50 p-4 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-orange-50 p-4 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <Utensils className="w-16 h-16 mx-auto mb-4 text-emerald-500" />
            <h2 className="text-2xl font-bold mb-2">View Subscriptions</h2>
            <p className="text-gray-600 mb-6">Sign in to manage your meal subscriptions</p>
            <Button 
              onClick={() => User.login()}
              className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
            >
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-orange-50 p-4 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            My Subscriptions 📋
          </h1>
          <p className="text-gray-600">Manage your meal plans and delivery details</p>
          
          {/* Commission Warning */}
          {!user.commission_eligible && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                <p className="text-yellow-800 font-medium">
                  Commission Suspended: You're not currently receiving referral commissions due to cancelled subscription.
                  <span className="block text-sm text-yellow-600 mt-1">
                    Subscribe to a new plan to reactivate commission earnings.
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Subscriptions List */}
        <div className="space-y-6">
          {subscriptions.length > 0 ? (
            subscriptions.map((subscription) => {
              const nextBilling = getNextBillingInfo(subscription);
              
              return (
                <Card key={subscription.id} className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
                  <CardHeader className="border-b border-gray-100">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-emerald-500 rounded-xl flex items-center justify-center">
                          <Utensils className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-xl font-bold">
                            {getMealPlanName(subscription.meal_plan_id)}
                          </CardTitle>
                          <p className="text-sm text-gray-600">
                            Subscription #{subscription.id.slice(-6)}
                            {subscription.renewal_count > 0 && (
                              <span className="ml-2 text-emerald-600">• Renewed {subscription.renewal_count}x</span>
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Badge 
                          variant={subscription.status === 'active' ? 'default' : 'secondary'}
                          className={
                            subscription.status === 'active' ? 'bg-emerald-100 text-emerald-700' :
                            subscription.status === 'paused' ? 'bg-yellow-100 text-yellow-700' :
                            subscription.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-700'
                          }
                        >
                          {subscription.status}
                        </Badge>
                        {subscription.auto_renewal && subscription.status === 'active' && (
                          <Badge className="bg-blue-100 text-blue-700">
                            <RefreshCw className="w-3 h-3 mr-1" />
                            Auto-Renew
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="p-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Subscription Details */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {format(new Date(subscription.start_date), 'MMM d, yyyy')} - 
                            {format(new Date(subscription.end_date), 'MMM d, yyyy')}
                          </span>
                        </div>
                        
                        {/* Auto-Renewal Info */}
                        {subscription.status === 'active' && (
                          <div className="p-3 bg-blue-50 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-blue-800">Auto-Renewal</span>
                              <button
                                onClick={() => handleToggleAutoRenewal(subscription.id, subscription.auto_renewal)}
                                disabled={updating === subscription.id}
                                className={`w-12 h-6 rounded-full transition-colors ${
                                  subscription.auto_renewal ? 'bg-blue-500' : 'bg-gray-300'
                                } relative`}
                              >
                                <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                                  subscription.auto_renewal ? 'translate-x-6' : 'translate-x-0.5'
                                }`} />
                              </button>
                            </div>
                            {subscription.auto_renewal ? (
                              <div className="text-sm text-blue-600">
                                <p>Next billing: {nextBilling.date}</p>
                                <p className="flex items-center gap-1">
                                  <DollarSign className="w-3 h-3" />
                                  ${nextBilling.amount} (no setup fee)
                                </p>
                              </div>
                            ) : (
                              <p className="text-sm text-gray-600">
                                Subscription will end on {format(new Date(subscription.end_date), 'MMM d, yyyy')}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-lg font-semibold text-emerald-600">
                            <span>Total Paid:</span>
                            <span>${subscription.amount_paid}</span>
                          </div>
                          {subscription.setup_fee > 0 && (
                            <div className="text-sm text-gray-600">
                              Plan: ${subscription.plan_amount} + Setup Fee: ${subscription.setup_fee}
                            </div>
                          )}
                          {subscription.is_first_subscription && (
                            <div className="text-xs text-orange-600">
                              ✨ Included one-time setup fee
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Delivery Address */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-gray-500" />
                            <span className="font-medium">Delivery Address</span>
                          </div>
                          {subscription.status === 'active' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => startEditAddress(subscription)}
                              disabled={editingAddress === subscription.id}
                            >
                              <Edit className="w-3 h-3 mr-1" />
                              Edit
                            </Button>
                          )}
                        </div>

                        {editingAddress === subscription.id ? (
                          <div className="space-y-2">
                            <Input
                              placeholder="Street Address"
                              value={newAddress.street || ''}
                              onChange={(e) => setNewAddress({...newAddress, street: e.target.value})}
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <Input
                                placeholder="City"
                                value={newAddress.city || ''}
                                onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                              />
                              <Input
                                placeholder="Province"
                                value={newAddress.province || ''}
                                onChange={(e) => setNewAddress({...newAddress, province: e.target.value})}
                              />
                            </div>
                            <Input
                              placeholder="Postal Code"
                              value={newAddress.postal_code || ''}
                              onChange={(e) => setNewAddress({...newAddress, postal_code: e.target.value})}
                            />
                            <div className="flex gap-2 pt-2">
                              <Button
                                size="sm"
                                onClick={() => handleUpdateAddress(subscription.id)}
                                disabled={updating === subscription.id}
                                className="bg-emerald-500 hover:bg-emerald-600"
                              >
                                {updating === subscription.id ? (
                                  <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                                ) : (
                                  <>
                                    <Check className="w-3 h-3 mr-1" />
                                    Save
                                  </>
                                )}
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setEditingAddress(null);
                                  setNewAddress({});
                                }}
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-sm text-gray-600">
                            {subscription.delivery_address ? (
                              <>
                                <p>{subscription.delivery_address.street}</p>
                                <p>
                                  {subscription.delivery_address.city}, {subscription.delivery_address.province} {subscription.delivery_address.postal_code}
                                </p>
                              </>
                            ) : (
                              <p className="text-red-500">No delivery address set</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    {subscription.status !== 'cancelled' && subscription.status !== 'expired' && (
                      <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
                        {subscription.status === 'active' ? (
                          <Button
                            variant="outline"
                            onClick={() => handlePauseSubscription(subscription.id)}
                            disabled={updating === subscription.id}
                            className="flex-1"
                          >
                            {updating === subscription.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-500"></div>
                            ) : (
                              <>
                                <Pause className="w-4 h-4 mr-2" />
                                Pause
                              </>
                            )}
                          </Button>
                        ) : subscription.status === 'paused' ? (
                          <Button
                            variant="outline"
                            onClick={() => handleResumeSubscription(subscription.id)}
                            disabled={updating === subscription.id}
                            className="flex-1 border-emerald-300 text-emerald-600 hover:bg-emerald-50"
                          >
                            {updating === subscription.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-emerald-500"></div>
                            ) : (
                              <>
                                <Play className="w-4 h-4 mr-2" />
                                Resume
                              </>
                            )}
                          </Button>
                        ) : null}

                        <Button
                          variant="destructive"
                          onClick={() => setConfirmCancel(subscription.id)}
                          disabled={updating === subscription.id}
                          className="flex-1"
                        >
                          <X className="w-4 h-4 mr-2" />
                          Cancel Plan
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <Card className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
              <CardContent className="p-8 text-center">
                <Utensils className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No subscriptions yet</h3>
                <p className="text-gray-500 mb-6">
                  Browse our delicious meal plans to get started
                </p>
                <Button className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700">
                  Browse Meal Plans
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Enhanced Cancel Confirmation Modal */}
        {confirmCancel && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md bg-white">
              <CardHeader className="border-b">
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  Cancel Subscription
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <p className="text-gray-600">
                    Are you sure you want to cancel this subscription?
                  </p>
                  
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <h4 className="font-semibold text-red-800 mb-2">⚠️ Important Notice:</h4>
                    <ul className="text-sm text-red-700 space-y-1">
                      <li>• You will stop receiving commissions from your referrals</li>
                      <li>• Your referrals will continue earning their commissions normally</li>
                      <li>• You can reactivate commission earnings by subscribing again</li>
                      <li>• This action cannot be undone</li>
                    </ul>
                  </div>
                </div>
                
                <div className="flex gap-3 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setConfirmCancel(null)}
                    className="flex-1"
                  >
                    Keep Subscription
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handleCancelSubscription(confirmCancel)}
                    disabled={updating === confirmCancel}
                    className="flex-1"
                  >
                    {updating === confirmCancel ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      'Yes, Cancel'
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}