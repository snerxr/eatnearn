
import React, { useState, useEffect } from "react";
import { MealPlan, User, Subscription, Delivery, Commission } from "@/api/entities"; // Added Commission
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Utensils,
  Clock,
  DollarSign,
  Check,
  Leaf,
  ChefHat,
  Calendar,
  Star,
  MapPin,
  Save,
  X, // Added X icon for modal close button
  CreditCard // Added CreditCard icon for payment button
} from "lucide-react";
import { motion } from "framer-motion";

// Import our new components
import LazyImage from "../components/ui/LazyImage";
import LazyList from "../components/ui/LazyList";
// Removed AddressAutocomplete import

export default function MealPlans() {
  const [mealPlans, setMealPlans] = useState([]);
  const [user, setUser] = useState(null);
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const userData = await User.me();
      setUser(userData);

      const plans = await MealPlan.filter({ is_active: true });
      setMealPlans(plans);
    } catch (error) {
      console.log("Error loading data:", error);
    }
    setLoading(false);
  };

  const handleSubscribe = async (mealPlan) => {
    if (!user) {
      User.login();
      return;
    }

    setSelectedPlan(mealPlan);
    setShowPaymentModal(true);
  };

  const generateDeliveries = async (subscription) => {
    try {
      const allDrivers = await User.filter({ user_type: 'driver' });
      if (allDrivers.length === 0) {
        console.error("No drivers available to assign deliveries. Deliveries will not be generated.");
        return;
      }

      let currentDate = new Date(subscription.start_date + 'T00:00:00');
      const endDate = new Date(subscription.end_date + 'T00:00:00');

      const deliveryPromises = [];

      while (currentDate <= endDate) {
        const randomDriver = allDrivers[Math.floor(Math.random() * allDrivers.length)];

        deliveryPromises.push(Delivery.create({
          subscription_id: subscription.id,
          delivery_date: currentDate.toISOString().split('T')[0],
          status: 'scheduled',
          driver_id: randomDriver.id,
          delivery_time: '12:00 PM - 2:00 PM',
          delivery_address: subscription.delivery_address,
        }));

        currentDate.setDate(currentDate.getDate() + 1);
      }

      await Promise.all(deliveryPromises);
      console.log(`Generated ${deliveryPromises.length} deliveries for subscription ${subscription.id}`);
    } catch (error) {
      console.error("Failed to generate deliveries:", error);
      throw error;
    }
  };

  const generateCommissions = async (subscriberUserId, subscriptionId) => {
    try {
      // Get the subscriber's details
      const subscriber = await User.filter({ id: subscriberUserId });
      if (subscriber.length === 0 || !subscriber[0].referred_by) {
        console.log("No referrer found for subscriber or subscriber not found.");
        return;
      }

      let currentUserId = subscriber[0].referred_by;
      let level = 1;
      const commissionAmounts = { 1: 30, 2: 10, 3: 5 }; // Level 1: $30, Level 2: $10, Level 3: $5

      // Generate commissions for up to 3 levels
      while (currentUserId && level <= 3) {
        // Get referrer details
        const referrer = await User.filter({ id: currentUserId });
        if (referrer.length === 0) {
          console.log(`Referrer with ID ${currentUserId} not found. Stopping commission chain.`);
          break;
        }

        const referrerUser = referrer[0];
        
        // Only generate commission if referrer is commission eligible (has active subscription)
        if (referrerUser.commission_eligible) {
          const commissionAmount = commissionAmounts[level];
          
          // Create commission record
          await Commission.create({
            referrer_id: referrerUser.id,
            referred_user_id: subscriberUserId,
            subscription_id: subscriptionId,
            level: level,
            amount: commissionAmount,
            status: 'paid' // Automatically mark as paid for this demo
          });

          // Update referrer's wallet balance and total earned
          const newWalletBalance = (referrerUser.wallet_balance || 0) + commissionAmount;
          const newTotalEarned = (referrerUser.total_earned || 0) + commissionAmount;
          
          await User.update(referrerUser.id, {
            wallet_balance: newWalletBalance,
            total_earned: newTotalEarned
          });

          console.log(`Generated Level ${level} commission: $${commissionAmount} for user ${referrerUser.full_name || referrerUser.id}`);
        } else {
          console.log(`Referrer ${referrerUser.full_name || referrerUser.id} is not commission eligible. Skipping commission for this level.`);
        }

        // Move to next level up the chain
        currentUserId = referrerUser.referred_by;
        level++;
      }
    } catch (error) {
      console.error("Error generating commissions:", error);
    }
  };

  const processPayment = async (paymentMethod, address, saveAsDefault) => {
    if (!selectedPlan || !user) return;

    setSubscribing(selectedPlan.id);
    setShowPaymentModal(false);

    try {
      const existingSubscriptions = await Subscription.filter({ user_id: user.id });
      const isFirstSubscription = existingSubscriptions.length === 0;
      
      const planAmount = selectedPlan.price;
      const setupFee = isFirstSubscription ? 50 : 0;
      const totalAmount = planAmount + setupFee;

      await new Promise(resolve => setTimeout(resolve, 2000));

      const startDate = new Date();
      const endDate = new Date();
      let nextBillingDate;
      
      if (selectedPlan.duration === 'weekly') {
        endDate.setDate(startDate.getDate() + 7);
        nextBillingDate = new Date(endDate);
        nextBillingDate.setDate(nextBillingDate.getDate() + 1);
      } else { // monthly
        endDate.setMonth(startDate.getMonth() + 1);
        nextBillingDate = new Date(endDate);
        nextBillingDate.setDate(nextBillingDate.getDate() + 1);
      }

      const newSubscription = await Subscription.create({
        user_id: user.id,
        meal_plan_id: selectedPlan.id,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        plan_amount: planAmount,
        setup_fee: setupFee,
        amount_paid: totalAmount,
        is_first_subscription: isFirstSubscription,
        auto_renewal: true, // Default to auto-renewal
        next_billing_date: nextBillingDate.toISOString().split('T')[0],
        renewal_count: 0,
        status: 'active',
        delivery_address: address
      });

      // Reactivate commission eligibility if user was previously ineligible
      if (!user.commission_eligible) {
        await User.updateMyUserData({ 
          commission_eligible: true,
          last_subscription_cancelled_date: null
        });
        // Update local user state as well
        setUser(prevUser => ({ ...prevUser, commission_eligible: true, last_subscription_cancelled_date: null }));
      }

      // Generate commissions for referrers (this is the key addition!)
      await generateCommissions(user.id, newSubscription.id);

      await generateDeliveries(newSubscription);

      if (saveAsDefault) {
        await User.updateMyUserData({ address });
        // Update local user state as well
        setUser(prevUser => ({ ...prevUser, address: address }));
      }

      const setupFeeMessage = isFirstSubscription ? ` (includes $50 setup fee)` : '';
      const renewalMessage = '\n\nYour subscription will auto-renew. You can disable this in "My Subscriptions".';
      
      alert(`Payment successful! Subscribed to ${selectedPlan.name} for $${totalAmount}${setupFeeMessage}. Your meals will be delivered to ${address.street}.${renewalMessage}`);
      setSelectedPlan(null);
    } catch (error) {
      console.error("Payment or delivery generation failed:", error);
      alert("Payment failed. Please try again.");
    }

    setSubscribing(null);
  };

  const filteredPlans = mealPlans.filter(plan => {
    if (activeFilter === "all") return true;
    return plan.type === activeFilter;
  });

  // Render individual meal plan card
  const renderMealPlan = (plan, index) => (
    <Card className="h-full shadow-lg border-0 bg-white/90 backdrop-blur-sm hover:shadow-xl transition-all duration-300 overflow-hidden">
      {/* Optimized Image with Lazy Loading */}
      <div className="h-48 relative">
        <LazyImage
          src={plan.image_url}
          alt={plan.name}
          className="w-full h-full"
          placeholder={
            <div className="w-full h-full bg-gradient-to-br from-emerald-400 to-orange-400 flex items-center justify-center">
              <Utensils className="w-16 h-16 text-white/80" />
            </div>
          }
        />
        <div className="absolute top-4 left-4">
          <Badge className={`${
            plan.type === 'vegetarian'
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-700'
          } border-0`}>
            {plan.type === 'vegetarian' ? '🌱 Veg' : '🍖 Non-Veg'}
          </Badge>
        </div>
        <div className="absolute top-4 right-4">
          <Badge className="bg-white/90 text-gray-700 border-0">
            <Star className="w-3 h-3 mr-1 fill-yellow-400 text-yellow-400" />
            4.8
          </Badge>
        </div>
      </div>

      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold text-gray-900">
          {plan.name}
        </CardTitle>
        <p className="text-gray-600 text-sm line-clamp-2">
          {plan.description}
        </p>
      </CardHeader>

      <CardContent className="pt-0">
        {/* Features */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            <span className="capitalize">{plan.duration}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Utensils className="w-4 h-4" />
            <span>{plan.meals_per_day} meals per day</span>
          </div>
        </div>

        {plan.features && (
          <div className="space-y-1 mb-4">
            {plan.features.slice(0, 3).map((feature, idx) => (
              <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                <Check className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        )}

        {/* Price and Subscribe */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1">
              <DollarSign className="w-5 h-5 text-emerald-600" />
              <span className="text-2xl font-bold text-emerald-600">
                {plan.price}
              </span>
            </div>
            <span className="text-xs text-gray-500">
              per {plan.duration}
            </span>
          </div>
          <Button
            onClick={() => handleSubscribe(plan)}
            disabled={subscribing === plan.id}
            className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
          >
            {subscribing === plan.id ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              'Subscribe'
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-orange-50 p-4 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-orange-50 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Delicious Tiffin Meal Plans 🍛
          </h1>
          <p className="text-gray-600 text-lg">
            Fresh, homemade meals delivered to your doorstep
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex justify-center mb-8">
          <Tabs value={activeFilter} onValueChange={setActiveFilter}>
            <TabsList className="bg-white shadow-sm">
              <TabsTrigger value="all" className="flex items-center gap-2">
                <Utensils className="w-4 h-4" />
                All Plans
              </TabsTrigger>
              <TabsTrigger value="vegetarian" className="flex items-center gap-2">
                <Leaf className="w-4 h-4" />
                Vegetarian
              </TabsTrigger>
              <TabsTrigger value="non_vegetarian" className="flex items-center gap-2">
                <ChefHat className="w-4 h-4" />
                Non-Vegetarian
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Lazy Loading Meal Plans Grid */}
        <LazyList
          items={filteredPlans}
          renderItem={renderMealPlan}
          itemsPerPage={6}
          emptyComponent={
            <div className="text-center py-12">
              <Utensils className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No meal plans found</h3>
              <p className="text-gray-500">Check back later for new delicious options!</p>
            </div>
          }
        />
      </div>

      {/* Fixed Payment Modal with Better Positioning */}
      {showPaymentModal && selectedPlan && (
        <PaymentModal
          user={user}
          plan={selectedPlan}
          onConfirm={processPayment}
          onCancel={() => {
            setShowPaymentModal(false);
            setSelectedPlan(null);
          }}
        />
      )}
    </div>
  );
}

// Enhanced Payment Modal with Better Layout
function PaymentModal({ user, plan, onConfirm, onCancel }) {
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });
  const [addressString, setAddressString] = useState('');
  const [address, setAddress] = useState({
    street: '',
    city: '',
    postal_code: '',
    province: ''
  });
  const [saveAsDefault, setSaveAsDefault] = useState(false);
  const [isFirstSubscription, setIsFirstSubscription] = useState(false);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const checkFirstSubscription = async () => {
      if (user?.address?.street) {
        const fullAddress = `${user.address.street}, ${user.address.city}, ${user.address.province} ${user.address.postal_code}`;
        setAddressString(fullAddress);
        setAddress(user.address);
        setSaveAsDefault(true);
      }
      
      try {
        if (user && user.id) {
          const existingSubscriptions = await Subscription.filter({ user_id: user.id });
          setIsFirstSubscription(existingSubscriptions.length === 0);
        } else {
          setIsFirstSubscription(false); 
        }
      } catch (error) {
        console.error("Error checking subscriptions:", error);
        setIsFirstSubscription(false);
      }
      setLoading(false);
    };
    
    checkFirstSubscription();
  }, [user]);

  const handleAddressChange = (value) => {
    setAddressString(value);
    
    // Simple parsing for any address string
    const parts = value.split(',').map(part => part.trim());
    setAddress({
      street: parts[0] || value, // First part as street, or the whole string if only one part
      city: parts[1] || 'Toronto', // Default city if not provided
      province: parts[2] || 'ON', // Default province if not provided
      postal_code: parts[3] || 'M5H 2N2' // Default postal code if not provided
    });
  };

  const isFormValid = () => {
    // Simple validation - just check that required fields have some content
    const addressValid = addressString.trim().length >= 5; // Ensure address string is not too short
    
    if (paymentMethod === 'credit_card' || paymentMethod === 'debit_card') {
      const cardValid = cardDetails.number.replace(/\s/g, '').length >= 10 && // Min 10 digits
                      cardDetails.expiry.length >= 4 && // MM/YY format (e.g., "12/25" is 5, but "1/25" is 4)
                      cardDetails.cvv.length >= 3 && // 3 or 4 digits
                      cardDetails.name.trim().length >= 2; // Name at least 2 chars
      
      return addressValid && cardValid;
    }
    
    // For other payment methods (PayPal, Interac, UPI), only address is required
    return addressValid;
  };

  const planAmount = plan.price;
  const setupFee = isFirstSubscription ? 50 : 0;
  const totalAmount = planAmount + setupFee;

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-md bg-white">
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto"></div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-[9999]" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="w-full max-w-lg max-h-[90vh] flex items-center">
        <Card className="w-full bg-white shadow-2xl rounded-xl flex flex-col max-h-[90vh]">
          {/* Fixed Header */}
          <CardHeader className="border-b bg-gradient-to-r from-emerald-50 to-orange-50 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold">Complete Payment</CardTitle>
                <p className="text-gray-600">Subscribe to {plan.name}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onCancel}
                className="hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </CardHeader>
          
          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto">
            <CardContent className="p-6 space-y-6">
              {/* Plan Summary */}
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{plan.name}</span>
                    <span className="font-bold text-emerald-600">${planAmount}</span>
                  </div>
                  <p className="text-sm text-gray-600 capitalize">
                    {plan.duration} plan • {plan.meals_per_day} meals/day
                  </p>
                  
                  {isFirstSubscription && (
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-orange-600">
                          ✨ One-time setup fee
                          <div className="text-xs text-gray-500">First subscription only</div>
                        </span>
                        <span className="font-medium text-orange-600">${setupFee}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Delivery Address - Simple Text Input */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Delivery Address *
                </label>
                <input
                  type="text"
                  value={addressString}
                  onChange={(e) => handleAddressChange(e.target.value)}
                  placeholder="Enter your full address (e.g., 123 Main St, Toronto, ON, M5H 2N2)"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 mb-3"
                />
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="saveAddress"
                    checked={saveAsDefault}
                    onChange={(e) => setSaveAsDefault(e.target.checked)}
                    className="h-4 w-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                  />
                  <label htmlFor="saveAddress" className="ml-2 block text-sm text-gray-900">
                    Save as my default address
                  </label>
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-4">
                <div>
                  <label htmlFor="payment-method" className="text-sm font-medium text-gray-700 mb-2 block">
                    Payment Method *
                  </label>
                  <select
                    id="payment-method"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="credit_card">Credit Card</option>
                    <option value="debit_card">Debit Card</option>
                    <option value="paypal">PayPal</option>
                    <option value="interac">Interac</option>
                    <option value="upi">UPI</option>
                  </select>
                </div>

                {(paymentMethod === 'credit_card' || paymentMethod === 'debit_card') && (
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Card Number * (e.g., 4111 1111 1111 1111)"
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Expiry * (MM/YY, e.g., 12/25)"
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                        className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      />
                      <input
                        type="text"
                        placeholder="CVV * (e.g., 123)"
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                        className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Cardholder Name * (John Doe)"
                      value={cardDetails.name}
                      onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="border-t border-gray-200 pt-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span>Plan Amount:</span>
                    <span>${planAmount}</span>
                  </div>
                  {setupFee > 0 && (
                    <div className="flex justify-between items-center text-orange-600">
                      <span>Setup Fee:</span>
                      <span>+${setupFee}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center text-lg font-bold border-t pt-2">
                    <span>Total Amount:</span>
                    <span className="text-emerald-600">${totalAmount}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </div>

          {/* Fixed Footer with Action Buttons */}
          <div className="border-t bg-gray-50 p-4 flex-shrink-0">
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={onCancel}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={() => onConfirm(paymentMethod, address, saveAsDefault)}
                disabled={!isFormValid()}
                className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Pay ${totalAmount}
              </Button>
            </div>
            {!isFormValid() && (
              <p className="text-xs text-red-500 mt-2 text-center">
                Please fill all required fields (*) to continue
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
