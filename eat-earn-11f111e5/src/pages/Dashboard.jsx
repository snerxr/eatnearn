
import React, { useState, useEffect } from "react";
import { User, Subscription, MealPlan, Commission, ReferralCode } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Utensils, 
  Users, 
  Wallet, 
  TrendingUp,
  Calendar,
  MapPin,
  Share2,
  Gift,
  X
} from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format, addDays } from "date-fns";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [referralCount, setReferralCount] = useState(0);
  const [loading, setLoading] = useState(true);
  
  // Referral code entry state
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [referralCodeInput, setReferralCodeInput] = useState('');
  const [referralProcessing, setReferralProcessing] = useState(false);

  useEffect(() => {
    loadDashboardData();
    
    // Check for referral code in URL
    const urlParams = new URLSearchParams(window.location.search);
    const refCode = urlParams.get('ref');
    if (refCode) {
      setReferralCodeInput(refCode);
    }
  }, []);

  const loadDashboardData = async () => {
    try {
      const userData = await User.me();
      setUser(userData);

      // Check if user needs to enter referral code (new user without referred_by)
      if (userData && !userData.referred_by) {
        // Check URL for referral code or show modal for manual entry
        const urlParams = new URLSearchParams(window.location.search);
        const refCode = urlParams.get('ref');
        if (refCode) {
          setReferralCodeInput(refCode);
          setShowReferralModal(true);
        } else {
          // Show modal for manual entry (only for very new users)
          const userAge = new Date() - new Date(userData.created_date);
          const isVeryNewUser = userAge < 10 * 60 * 1000; // 10 minutes instead of 5
          if (isVeryNewUser) {
            setShowReferralModal(true);
          }
        }
      }

      const userSubscriptions = await Subscription.filter({ user_id: userData.id });
      setSubscriptions(userSubscriptions);

      const commissions = await Commission.filter({ referrer_id: userData.id });
      const earnings = commissions.reduce((sum, comm) => sum + (comm.amount || 0), 0);
      setTotalEarnings(earnings);

      const referrals = await User.filter({ referred_by: userData.id });
      setReferralCount(referrals.length);
    } catch (error) {
      console.log("Error loading dashboard data:", error);
    }
    setLoading(false);
  };

  const handleReferralSubmit = async () => {
    if (!referralCodeInput.trim()) {
      alert("Please enter a referral code.");
      return;
    }

    setReferralProcessing(true);
    try {
      const codeToFind = referralCodeInput.trim().toUpperCase();
      console.log("Looking for referral code:", codeToFind);

      // Securely find user with this referral code using the public ReferralCode entity
      const matchingCodes = await ReferralCode.filter({ code: codeToFind });
      
      if (matchingCodes.length === 0) {
        console.log("No user found with referral code:", codeToFind);
        alert("Invalid referral code. Please check and try again.");
        setReferralProcessing(false);
        return;
      }

      const referrer = matchingCodes[0];
      console.log("Found referrer:", referrer.user_full_name, referrer.user_id);
      
      // Check if user is trying to refer themselves
      if (referrer.user_id === user.id) {
        alert("You cannot use your own referral code!");
        setReferralProcessing(false);
        return;
      }
      
      // Update current user with referrer
      await User.updateMyUserData({ referred_by: referrer.user_id });
      
      // Show success message
      alert(`Great! You've been referred by ${referrer.user_full_name}. You'll both earn rewards when you make your first subscription!`);
      
      setShowReferralModal(false);
      
      // Reload dashboard to reflect changes
      await loadDashboardData();
      
    } catch (error) {
      console.error("Error processing referral:", error);
      alert(`Error processing referral code. Please try again.`);
    }
    setReferralProcessing(false);
  };

  const shareReferralCode = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Join Eat & Earn',
        text: `Use my referral code ${user?.referral_code} to get started with delicious tiffin delivery!`,
        url: `${window.location.origin}?ref=${user?.referral_code}`
      });
    } else {
      const shareText = `Join Eat & Earn with my referral code ${user?.referral_code}! Visit: ${window.location.origin}?ref=${user?.referral_code}`;
      navigator.clipboard.writeText(shareText);
      alert("Referral link copied to clipboard!");
    }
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
            <h2 className="text-2xl font-bold mb-2">Welcome to Eat & Earn</h2>
            <p className="text-gray-600 mb-6">Sign in to start your tiffin delivery journey</p>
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
      <div className="max-w-7xl mx-auto">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {user.full_name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-gray-600">Here's what's happening with your account</p>
          
          {/* Debug Info - Show user's referral code prominently */}
          {user.referral_code && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Your Referral Code:</strong> <code className="bg-white px-2 py-1 rounded text-blue-600 font-bold">{user.referral_code}</code>
              </p>
              {user.referred_by && (
                <p className="text-sm text-green-800 mt-1">
                  ✅ You were referred by another user
                </p>
              )}
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-100">Wallet Balance</p>
                  <p className="text-2xl font-bold">${(user.wallet_balance || 0).toFixed(2)}</p>
                </div>
                <Wallet className="w-8 h-8 text-emerald-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100">Total Earnings</p>
                  <p className="text-2xl font-bold">${totalEarnings.toFixed(2)}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-orange-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100">Referrals</p>
                  <p className="text-2xl font-bold">{referralCount}</p>
                </div>
                <Users className="w-8 h-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100">Active Plans</p>
                  <p className="text-2xl font-bold">{subscriptions.filter(s => s.status === 'active').length}</p>
                </div>
                <Utensils className="w-8 h-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Active Subscriptions */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-bold">My Subscriptions</CardTitle>
                  <Link to={createPageUrl("MealPlans")}>
                    <Button variant="outline" size="sm">
                      Browse Plans
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {subscriptions.length > 0 ? (
                  <div className="space-y-4">
                    {subscriptions.slice(0, 3).map((subscription) => (
                      <div key={subscription.id} className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold">Subscription #{subscription.id.slice(-6)}</h4>
                          <div className="flex gap-2">
                            <Badge 
                              variant={subscription.status === 'active' ? 'default' : 'secondary'}
                              className={subscription.status === 'active' ? 'bg-emerald-100 text-emerald-700' : ''}
                            >
                              {subscription.status}
                            </Badge>
                          </div>
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3 h-3" />
                            <span>{format(new Date(subscription.start_date), 'MMM d, yyyy')} - {format(new Date(subscription.end_date), 'MMM d, yyyy')}</span>
                          </div>
                          {subscription.delivery_address?.street && (
                            <div className="flex items-center gap-2">
                              <MapPin className="w-3 h-3" />
                              <span>{subscription.delivery_address.street}, {subscription.delivery_address.city}</span>
                            </div>
                          )}
                          <p className="font-medium text-emerald-600">${subscription.amount_paid}</p>
                        </div>
                        <div className="mt-3">
                          <Link to={createPageUrl("MySubscriptions")}>
                            <Button variant="outline" size="sm" className="w-full">
                              Manage Subscription
                            </Button>
                          </Link>
                        </div>
                      </div>
                    ))}

                    {subscriptions.length > 3 && (
                      <div className="pt-4 border-t border-gray-200">
                        <Link to={createPageUrl("MySubscriptions")}>
                          <Button variant="outline" className="w-full">
                            View All Subscriptions ({subscriptions.length})
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Utensils className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-600 mb-2">No subscriptions yet</h3>
                    <p className="text-gray-500 mb-4">Browse our delicious meal plans to get started</p>
                    <Link to={createPageUrl("MealPlans")}>
                      <Button className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700">
                        Browse Meal Plans
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Referral Section */}
          <div className="space-y-6">
            <Card className="shadow-lg border-0 bg-gradient-to-br from-emerald-50 to-orange-50">
              <CardHeader className="border-b border-emerald-100">
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <Share2 className="w-5 h-5" />
                  Share & Earn
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-bold mb-2">Your Referral Code</h3>
                  <div className="bg-white rounded-lg p-3 border-2 border-dashed border-emerald-300 mb-4">
                    <code className="text-xl font-bold text-emerald-600">{user.referral_code}</code>
                  </div>
                  <Button 
                    onClick={shareReferralCode}
                    className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
                  >
                    Share Code
                  </Button>
                  <div className="mt-4 text-sm text-gray-600">
                    <p>Earn commissions on 3 levels:</p>
                    <p>Level 1: $30 • Level 2: $10 • Level 3: $5</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-3">
                  <Link to={createPageUrl("Wallet")} className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <Wallet className="w-4 h-4 mr-2" />
                      View Wallet
                    </Button>
                  </Link>
                  <Link to={createPageUrl("MySubscriptions")} className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <Calendar className="w-4 h-4 mr-2" />
                      My Subscriptions
                    </Button>
                  </Link>
                  <Link to={createPageUrl("Referrals")} className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <Users className="w-4 h-4 mr-2" />
                      My Referrals
                    </Button>
                  </Link>
                  <Link to={createPageUrl("MealPlans")} className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <Utensils className="w-4 h-4 mr-2" />
                      Browse Plans
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Enhanced Referral Code Entry Modal */}
        {showReferralModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md bg-white">
              <CardHeader className="border-b">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    <Gift className="w-5 h-5 text-emerald-500" />
                    Enter Referral Code
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowReferralModal(false)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <p className="text-gray-600">
                    If someone shared a referral code with you, enter it below to connect your accounts and earn rewards together!
                  </p>
                </div>
                
                <div className="space-y-4">
                  <Input
                    placeholder="Enter referral code (e.g., EAT123XYZ)"
                    value={referralCodeInput}
                    onChange={(e) => setReferralCodeInput(e.target.value.toUpperCase())}
                    className="text-center font-mono text-lg"
                  />
                  
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setShowReferralModal(false)}
                      className="flex-1"
                    >
                      Skip for now
                    </Button>
                    <Button
                      onClick={handleReferralSubmit}
                      disabled={referralProcessing || !referralCodeInput.trim()}
                      className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
                    >
                      {referralProcessing ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        'Connect Account'
                      )}
                    </Button>
                  </div>
                  
                  <p className="text-xs text-gray-500 text-center">
                    You can always add a referral code later from the Referrals page
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
