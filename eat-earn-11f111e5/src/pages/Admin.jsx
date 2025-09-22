
import React, { useState, useEffect } from "react";
import { User, MealPlan, Subscription, Commission } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Settings, 
  Users, 
  Utensils, 
  DollarSign,
  TrendingUp,
  Calendar,
  Plus,
  Shield,
  Edit,
  Save,
  X
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";


function UserEditModal({ user, onSave, onClose }) {
  const [userType, setUserType] = useState(user.user_type);
  const [role, setRole] = useState(user.role);

  const handleSave = () => {
    onSave(user.id, { user_type: userType, role });
  };

  return (
    <Dialog open={!!user} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit User: {user.full_name}</DialogTitle>
          <DialogDescription>
            Modify the roles and type for this user.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="user-type" className="text-right">
              User Type
            </Label>
            <Select value={userType} onValueChange={setUserType}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="customer">Customer</SelectItem>
                <SelectItem value="driver">Driver</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="role" className="text-right">
              Access Role
            </Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">User</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
          <Button onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


export default function Admin() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [mealPlans, setMealPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      let userData = await User.me();
      
      const allUsers = await User.list();
      const admins = allUsers.filter(u => u.role === 'admin' || u.user_type === 'admin');

      // If no admin exists, make the current user the first admin.
      if (admins.length === 0) {
        await User.update(userData.id, { role: 'admin', user_type: 'admin' });
        // Refetch user data and all users list
        userData = await User.me();
        const updatedUsers = await User.list('-created_date');
        setUsers(updatedUsers);
      } else {
        setUsers(allUsers.sort((a, b) => new Date(b.created_date) - new Date(a.created_date)));
      }

      // Check for access after potential promotion
      if (userData.role !== 'admin' && userData.user_type !== 'admin') {
        window.location.href = '/'; // Or a dedicated "access denied" page
        return;
      }

      setUser(userData);

      const [allMealPlans, allSubscriptions, allCommissions] = await Promise.all([
        MealPlan.list('-created_date'),
        Subscription.list('-created_date'),
        Commission.list('-created_date')
      ]);

      setMealPlans(allMealPlans);
      setSubscriptions(allSubscriptions);
      setCommissions(allCommissions);
    } catch (error) {
      console.log("Error loading admin data:", error);
    }
    setLoading(false);
  };
  
  const handleSaveUser = async (userId, data) => {
    try {
      await User.update(userId, data);
      setEditingUser(null);
      // Reload users to reflect changes
      const updatedUsers = await User.list('-created_date');
      setUsers(updatedUsers);
    } catch (error) {
      alert("Failed to update user.");
      console.error("Error updating user:", error);
    }
  };


  const getTotalRevenue = () => {
    return subscriptions.reduce((sum, sub) => sum + (sub.amount_paid || 0), 0);
  };

  const getTotalCommissionsPaid = () => {
    return commissions.filter(c => c.status === 'paid').reduce((sum, c) => sum + (c.amount || 0), 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-orange-50 p-4 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (!user || (user.role !== 'admin' && user.user_type !== 'admin')) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream-50 to-orange-50 p-4 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <Shield className="w-16 h-16 mx-auto mb-4 text-red-500" />
            <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-6">Admin access required</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-orange-50 p-4 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            Admin Dashboard ⚡
          </h1>
          <p className="text-gray-600">Manage your Eat & Earn platform</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-100">Total Users</p>
                  <p className="text-3xl font-bold">{users.length}</p>
                </div>
                <Users className="w-10 h-10 text-emerald-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100">Active Subscriptions</p>
                  <p className="text-3xl font-bold">{subscriptions.filter(s => s.status === 'active').length}</p>
                </div>
                <Utensils className="w-10 h-10 text-orange-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100">Total Revenue</p>
                  <p className="text-3xl font-bold">${getTotalRevenue().toFixed(2)}</p>
                </div>
                <DollarSign className="w-10 h-10 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100">Commissions Paid</p>
                  <p className="text-3xl font-bold">${getTotalCommissionsPaid().toFixed(2)}</p>
                </div>
                <TrendingUp className="w-10 h-10 text-blue-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Admin Tabs */}
        <Card className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
          <Tabs defaultValue="users" className="w-full">
            <CardHeader className="border-b border-gray-100">
              <TabsList className="bg-gray-100">
                <TabsTrigger value="users">Users</TabsTrigger>
                <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
                <TabsTrigger value="meal-plans">Meal Plans</TabsTrigger>
                <TabsTrigger value="commissions">Commissions</TabsTrigger>
              </TabsList>
            </CardHeader>

            <TabsContent value="users" className="p-6">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>User Type</TableHead>
                      <TableHead>Access Role</TableHead>
                      <TableHead>Wallet Balance</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.full_name}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <Badge variant={u.user_type === 'admin' ? 'default' : 'secondary'}>
                            {u.user_type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={u.role === 'admin' ? 'destructive' : 'outline'}>
                            {u.role}
                          </Badge>
                        </TableCell>
                        <TableCell>${(u.wallet_balance || 0).toFixed(2)}</TableCell>
                        <TableCell>
                          {new Date(u.created_date).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm" onClick={() => setEditingUser(u)}>
                            <Edit className="w-3 h-3 mr-1" />
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="subscriptions" className="p-6">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Start Date</TableHead>
                      <TableHead>End Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subscriptions.slice(0, 10).map((subscription) => (
                      <TableRow key={subscription.id}>
                        <TableCell className="font-medium">#{subscription.id.slice(-6)}</TableCell>
                        <TableCell>{subscription.user_id?.slice(-6)}</TableCell>
                        <TableCell>${subscription.amount_paid}</TableCell>
                        <TableCell>
                          <Badge 
                            variant={subscription.status === 'active' ? 'default' : 'secondary'}
                            className={subscription.status === 'active' ? 'bg-emerald-100 text-emerald-700' : ''}
                          >
                            {subscription.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(subscription.start_date).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {new Date(subscription.end_date).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="meal-plans" className="p-6">
              <div className="mb-4">
                <Button className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Meal Plan
                </Button>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Meals/Day</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mealPlans.map((plan) => (
                      <TableRow key={plan.id}>
                        <TableCell className="font-medium">{plan.name}</TableCell>
                        <TableCell>
                          <Badge variant={plan.type === 'vegetarian' ? 'secondary' : 'outline'}>
                            {plan.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="capitalize">{plan.duration}</TableCell>
                        <TableCell>${plan.price}</TableCell>
                        <TableCell>{plan.meals_per_day}</TableCell>
                        <TableCell>
                          <Badge variant={plan.is_active ? 'default' : 'secondary'}>
                            {plan.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="commissions" className="p-6">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Referrer</TableHead>
                      <TableHead>Level</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {commissions.slice(0, 10).map((commission) => (
                      <TableRow key={commission.id}>
                        <TableCell>#{commission.referrer_id?.slice(-6)}</TableCell>
                        <TableCell>
                          <Badge className={
                            commission.level === 1 ? 'bg-emerald-100 text-emerald-700' :
                            commission.level === 2 ? 'bg-blue-100 text-blue-700' :
                            'bg-purple-100 text-purple-700'
                          }>
                            Level {commission.level}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">${commission.amount}</TableCell>
                        <TableCell>
                          <Badge 
                            variant={commission.status === 'paid' ? 'default' : 'secondary'}
                            className={commission.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'}
                          >
                            {commission.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(commission.created_date).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
        {editingUser && (
          <UserEditModal 
            user={editingUser}
            onSave={handleSaveUser}
            onClose={() => setEditingUser(null)}
          />
        )}
      </div>
    </div>
  );
}
