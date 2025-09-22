
import React, { useState, useEffect } from "react";
import { User, Commission } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Wallet, 
  TrendingUp, 
  Download, 
  DollarSign,
  Calendar,
  Users,
  ArrowUpRight,
  CreditCard,
  Clock,
  AlertTriangle // Added AlertTriangle import here
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function WalletPage() {
  const [user, setUser] = useState(null);
  const [commissions, setCommissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState(false);

  useEffect(() => {
    loadWalletData();
  }, []);

  const loadWalletData = async () => {
    try {
      const userData = await User.me();
      setUser(userData);

      // Only show commissions if user is eligible (has active subscription)
      const userCommissions = userData.commission_eligible 
        ? await Commission.filter({ referrer_id: userData.id }, '-created_date')
        : [];
      setCommissions(userCommissions);
    } catch (error) {
      console.log("Error loading wallet data:", error);
    }
    setLoading(false);
  };

  const handleWithdraw = async () => {
    setWithdrawing(true);
    // In a real app, this would integrate with payment processing
    setTimeout(() => {
      alert("Withdrawal request submitted! You'll receive funds within 3-5 business days.");
      setWithdrawing(false);
    }, 2000);
  };

  const totalEarned = commissions.reduce((sum, comm) => sum + (comm.amount || 0), 0);
  const paidCommissions = commissions.filter(c => c.status === 'paid');
  const pendingCommissions = commissions.filter(c => c.status === 'pending');

  const getCommissionLevelColor = (level) => {
    const colors = {
      1: "bg-emerald-100 text-emerald-700",
      2: "bg-blue-100 text-blue-700", 
      3: "bg-purple-100 text-purple-700"
    };
    return colors[level] || "bg-gray-100 text-gray-700";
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
            <Wallet className="w-16 h-16 mx-auto mb-4 text-emerald-500" />
            <h2 className="text-2xl font-bold mb-2">Access Your Wallet</h2>
            <p className="text-gray-600 mb-6">Sign in to view your earnings and commissions</p>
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
            My Wallet 💰
          </h1>
          <p className="text-gray-600">Track your earnings and manage withdrawals</p>
          
          {/* Commission Status Warning */}
          {!user.commission_eligible && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                <div>
                  <p className="text-yellow-800 font-medium">
                    Commission Earnings Suspended
                  </p>
                  <p className="text-sm text-yellow-600">
                    You're not currently receiving new referral commissions due to a cancelled subscription. 
                    Subscribe to a meal plan to reactivate earnings.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Wallet Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-100">Available Balance</p>
                  <p className="text-3xl font-bold">${(user.wallet_balance || 0).toFixed(2)}</p>
                  <Button 
                    onClick={handleWithdraw}
                    disabled={withdrawing || (user.wallet_balance || 0) < 10}
                    size="sm" 
                    className="mt-3 bg-white text-emerald-600 hover:bg-gray-100"
                  >
                    {withdrawing ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-emerald-600"></div>
                    ) : (
                      <>
                        <Download className="w-4 h-4 mr-2" />
                        Withdraw
                      </>
                    )}
                  </Button>
                </div>
                <Wallet className="w-12 h-12 text-emerald-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100">Total Earned</p>
                  <p className="text-3xl font-bold">${totalEarned.toFixed(2)}</p>
                </div>
                <TrendingUp className="w-12 h-12 text-orange-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100">Pending</p>
                  <p className="text-3xl font-bold">
                    ${pendingCommissions.reduce((sum, c) => sum + (c.amount || 0), 0).toFixed(2)}
                  </p>
                </div>
                <Clock className="w-12 h-12 text-purple-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Commission Details */}
        <Card className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="border-b border-gray-100">
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Commission History
              {!user.commission_eligible && (
                <Badge className="bg-yellow-100 text-yellow-700 ml-2">
                  Suspended
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Tabs defaultValue="all" className="w-full">
              <div className="p-6 pb-0">
                <TabsList className="bg-gray-100">
                  <TabsTrigger value="all">All Commissions</TabsTrigger>
                  <TabsTrigger value="pending">Pending</TabsTrigger>
                  <TabsTrigger value="paid">Paid</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="all" className="p-6 pt-4">
                <CommissionTable commissions={commissions} getCommissionLevelColor={getCommissionLevelColor} />
              </TabsContent>

              <TabsContent value="pending" className="p-6 pt-4">
                <CommissionTable commissions={pendingCommissions} getCommissionLevelColor={getCommissionLevelColor} />
              </TabsContent>

              <TabsContent value="paid" className="p-6 pt-4">
                <CommissionTable commissions={paidCommissions} getCommissionLevelColor={getCommissionLevelColor} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Commission Structure Info */}
        <Card className="mt-6 shadow-lg border-0 bg-gradient-to-br from-emerald-50 to-orange-50">
          <CardHeader>
            <CardTitle className="text-xl font-bold">Commission Structure</CardTitle>
            <p className="text-sm text-gray-600">
              {user.commission_eligible 
                ? "You're currently eligible to receive commissions" 
                : "Requires active subscription to receive commissions"
              }
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-emerald-600 font-bold text-lg">1</span>
                </div>
                <h3 className="font-semibold text-lg">Level 1</h3>
                <p className="text-2xl font-bold text-emerald-600">$30</p>
                <p className="text-sm text-gray-600">Direct referrals</p>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-blue-600 font-bold text-lg">2</span>
                </div>
                <h3 className="font-semibold text-lg">Level 2</h3>
                <p className="text-2xl font-bold text-blue-600">$10</p>
                <p className="text-sm text-gray-600">2nd level referrals</p>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-purple-600 font-bold text-lg">3</span>
                </div>
                <h3 className="font-semibold text-lg">Level 3</h3>
                <p className="text-2xl font-bold text-purple-600">$5</p>
                <p className="text-sm text-gray-600">3rd level referrals</p>
              </div>
            </div>
            
            {!user.commission_eligible && (
              <div className="mt-4 text-center">
                <Link to={createPageUrl("MealPlans")}>
                  <Button className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700">
                    Subscribe to Reactivate Commissions
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function CommissionTable({ commissions, getCommissionLevelColor }) {
  if (commissions.length === 0) {
    return (
      <div className="text-center py-8">
        <DollarSign className="w-16 h-16 mx-auto text-gray-300 mb-4" />
        <h3 className="text-lg font-semibold text-gray-600 mb-2">No commissions yet</h3>
        <p className="text-gray-500">Start referring friends to earn commissions!</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Level</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Referred User</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {commissions.map((commission) => (
            <TableRow key={commission.id}>
              <TableCell>
                {format(new Date(commission.created_date), "MMM d, yyyy")}
              </TableCell>
              <TableCell>
                <Badge className={getCommissionLevelColor(commission.level)}>
                  Level {commission.level}
                </Badge>
              </TableCell>
              <TableCell className="font-semibold text-emerald-600">
                ${commission.amount?.toFixed(2)}
              </TableCell>
              <TableCell>
                <Badge 
                  variant={commission.status === 'paid' ? 'default' : 'secondary'}
                  className={commission.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'}
                >
                  {commission.status}
                </Badge>
              </TableCell>
              <TableCell>
                <span className="text-gray-600">
                  User #{commission.referred_user_id?.slice(-6)}
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
