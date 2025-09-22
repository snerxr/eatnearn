import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle,
  Users,
  Truck,
  CreditCard,
  MapPin,
  Share2,
  TestTube,
  AlertTriangle,
  Copy,
  ExternalLink
} from "lucide-react";

export default function TestingGuide() {
  const [checkedSteps, setCheckedSteps] = useState([]);

  const toggleStep = (stepId) => {
    setCheckedSteps(prev => 
      prev.includes(stepId) 
        ? prev.filter(id => id !== stepId)
        : [...prev, stepId]
    );
  };

  const TestStep = ({ id, title, description, isCompleted, children }) => (
    <Card className={`mb-4 border-2 ${isCompleted ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <Button
            variant={isCompleted ? "default" : "outline"}
            size="sm"
            onClick={() => toggleStep(id)}
            className={isCompleted ? "bg-green-500 hover:bg-green-600" : ""}
          >
            <CheckCircle className="w-4 h-4" />
          </Button>
          <div>
            <CardTitle className="text-lg">{title}</CardTitle>
            <p className="text-sm text-gray-600">{description}</p>
          </div>
        </div>
      </CardHeader>
      {children && (
        <CardContent className="pt-0">
          {children}
        </CardContent>
      )}
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-50 to-orange-50 p-4 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            🧪 System Testing Guide
          </h1>
          <p className="text-gray-600">Comprehensive testing scenarios for the Eat & Earn platform</p>
        </div>

        <Tabs defaultValue="setup" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="setup">Setup</TabsTrigger>
            <TabsTrigger value="customer">Customer</TabsTrigger>
            <TabsTrigger value="referral">Referrals</TabsTrigger>
            <TabsTrigger value="driver">Driver</TabsTrigger>
            <TabsTrigger value="admin">Admin</TabsTrigger>
          </TabsList>

          <TabsContent value="setup" className="space-y-4">
            <Card className="bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TestTube className="w-5 h-5" />
                  Testing Environment Setup
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-white rounded-lg">
                    <h4 className="font-semibold mb-2">📋 Pre-Testing Checklist:</h4>
                    <ul className="space-y-2 text-sm">
                      <li>✅ Sample meal plans have been inserted</li>
                      <li>✅ All entities are properly configured</li>
                      <li>✅ User authentication is working</li>
                      <li>✅ Navigation between pages is functional</li>
                    </ul>
                  </div>

                  <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-600" />
                      Important Testing Notes:
                    </h4>
                    <ul className="space-y-1 text-sm text-yellow-800">
                      <li>• Use real email addresses for testing user accounts</li>
                      <li>• Test with multiple browser tabs for different user roles</li>
                      <li>• Clear browser storage between major test scenarios</li>
                      <li>• Take screenshots of successful test results</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <TestStep
              id="setup-1"
              title="Create Test User Accounts"
              description="Set up multiple user accounts with different roles"
              isCompleted={checkedSteps.includes('setup-1')}
            >
              <div className="space-y-3">
                <div className="p-3 bg-gray-50 rounded">
                  <h5 className="font-medium">Customer Account 1 (Referrer)</h5>
                  <p className="text-sm text-gray-600">Email: customer1@test.com</p>
                  <p className="text-sm text-gray-600">Role: Customer (will refer others)</p>
                </div>
                <div className="p-3 bg-gray-50 rounded">
                  <h5 className="font-medium">Customer Account 2 (Referred)</h5>
                  <p className="text-sm text-gray-600">Email: customer2@test.com</p>
                  <p className="text-sm text-gray-600">Role: Customer (will be referred by customer1)</p>
                </div>
                <div className="p-3 bg-gray-50 rounded">
                  <h5 className="font-medium">Driver Account</h5>
                  <p className="text-sm text-gray-600">Email: driver@test.com</p>
                  <p className="text-sm text-gray-600">Role: Driver (for delivery testing)</p>
                </div>
                <div className="p-3 bg-gray-50 rounded">
                  <h5 className="font-medium">Admin Account</h5>
                  <p className="text-sm text-gray-600">Email: admin@test.com</p>
                  <p className="text-sm text-gray-600">Role: Admin (for management)</p>
                </div>
              </div>
            </TestStep>
          </TabsContent>

          <TabsContent value="customer" className="space-y-4">
            <TestStep
              id="customer-1"
              title="User Registration & Referral Code Generation"
              description="Test new user signup and automatic referral code creation"
              isCompleted={checkedSteps.includes('customer-1')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. Sign in with customer1@test.com</p>
                <p className="text-sm">2. Check Dashboard - verify referral code is generated</p>
                <p className="text-sm">3. Note down the referral code for later use</p>
                <p className="text-sm">4. Verify wallet balance shows $0.00</p>
              </div>
            </TestStep>

            <TestStep
              id="customer-2"
              title="Browse & Subscribe to Meal Plan"
              description="Test meal plan selection and subscription process"
              isCompleted={checkedSteps.includes('customer-2')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. Navigate to Meal Plans</p>
                <p className="text-sm">2. Select "Classic Vegetarian Thali" ($75/week)</p>
                <p className="text-sm">3. Click Subscribe and fill delivery address</p>
                <p className="text-sm">4. Complete payment ($75 + $50 setup fee = $125)</p>
                <p className="text-sm">5. Verify subscription appears in "My Subscriptions"</p>
                <p className="text-sm">6. Check that deliveries are auto-generated</p>
              </div>
            </TestStep>

            <TestStep
              id="customer-3"
              title="Address Management"
              description="Test delivery address autocomplete and editing"
              isCompleted={checkedSteps.includes('customer-3')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. Go to My Subscriptions</p>
                <p className="text-sm">2. Click "Edit" on delivery address</p>
                <p className="text-sm">3. Test address autocomplete by typing "123 Bay"</p>
                <p className="text-sm">4. Select from suggestions and save</p>
                <p className="text-sm">5. Verify address is updated</p>
              </div>
            </TestStep>

            <TestStep
              id="customer-4"
              title="Subscription Management"
              description="Test auto-renewal toggle, pause, and cancel features"
              isCompleted={checkedSteps.includes('customer-4')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. In My Subscriptions, toggle auto-renewal OFF</p>
                <p className="text-sm">2. Verify "Next billing" message changes</p>
                <p className="text-sm">3. Toggle auto-renewal back ON</p>
                <p className="text-sm">4. Test Pause subscription</p>
                <p className="text-sm">5. Test Resume subscription</p>
                <p className="text-sm">6. Test Cancel (note: affects commission eligibility)</p>
              </div>
            </TestStep>
          </TabsContent>

          <TabsContent value="referral" className="space-y-4">
            <TestStep
              id="referral-1"
              title="Share Referral Code"
              description="Test referral code sharing and URL generation"
              isCompleted={checkedSteps.includes('referral-1')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. As customer1, go to Referrals page</p>
                <p className="text-sm">2. Copy referral code using copy button</p>
                <p className="text-sm">3. Test share functionality (mobile/desktop)</p>
                <p className="text-sm">4. Verify referral URL includes code parameter</p>
              </div>
            </TestStep>

            <TestStep
              id="referral-2"
              title="Referred User Registration"
              description="Test new user signup using referral code"
              isCompleted={checkedSteps.includes('referral-2')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. Open new browser/incognito tab</p>
                <p className="text-sm">2. Sign in as customer2@test.com</p>
                <p className="text-sm">3. Manually set referred_by field to customer1's ID</p>
                <p className="text-sm">4. Verify referral connection is established</p>
                <div className="p-3 bg-blue-50 rounded">
                  <p className="text-xs text-blue-700">
                    <strong>Note:</strong> In production, referral codes would be automatically processed during signup
                  </p>
                </div>
              </div>
            </TestStep>

            <TestStep
              id="referral-3"
              title="Commission Generation"
              description="Test commission creation when referred user subscribes"
              isCompleted={checkedSteps.includes('referral-3')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. As customer2, subscribe to any meal plan</p>
                <p className="text-sm">2. Check that commission is created for customer1</p>
                <p className="text-sm">3. Verify commission amount: $30 (Level 1)</p>
                <p className="text-sm">4. Check customer1's wallet balance increases</p>
                <p className="text-sm">5. Verify commission appears in Wallet → Commission History</p>
              </div>
            </TestStep>

            <TestStep
              id="referral-4"
              title="Achievement System"
              description="Test referral milestone achievements and titles"
              isCompleted={checkedSteps.includes('referral-4')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. As customer1, check Referrals page for achievements</p>
                <p className="text-sm">2. Should see "The Spark" achievement (1 referral)</p>
                <p className="text-sm">3. Click "Acknowledge" to claim the title</p>
                <p className="text-sm">4. Verify achievement moves to "Earned Titles" section</p>
                <p className="text-sm">5. Create more referred users to test higher milestones</p>
              </div>
            </TestStep>

            <TestStep
              id="referral-5"
              title="Commission Eligibility Rules"
              description="Test commission suspension on subscription cancellation"
              isCompleted={checkedSteps.includes('referral-5')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. As customer1, cancel your subscription</p>
                <p className="text-sm">2. Verify commission_eligible becomes false</p>
                <p className="text-sm">3. Check warning appears on Wallet and Referrals pages</p>
                <p className="text-sm">4. Create new referral - should NOT generate commission</p>
                <p className="text-sm">5. Re-subscribe to reactivate commission eligibility</p>
              </div>
            </TestStep>
          </TabsContent>

          <TabsContent value="driver" className="space-y-4">
            <TestStep
              id="driver-1"
              title="Driver Account Setup"
              description="Configure user as driver and test dashboard access"
              isCompleted={checkedSteps.includes('driver-1')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. Sign in as driver@test.com</p>
                <p className="text-sm">2. Go to Admin panel and change user_type to "driver"</p>
                <p className="text-sm">3. Refresh and verify Driver Dashboard appears in menu</p>
                <p className="text-sm">4. Navigate to Driver Dashboard</p>
              </div>
            </TestStep>

            <TestStep
              id="driver-2"
              title="Delivery Batch Assignment"
              description="Test kitchen batch creation and driver assignment"
              isCompleted={checkedSteps.includes('driver-2')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. Go to Kitchen Dashboard (admin access)</p>
                <p className="text-sm">2. Create delivery batch for today's date</p>
                <p className="text-sm">3. Assign driver to the batch</p>
                <p className="text-sm">4. Set status to "ready_for_pickup"</p>
                <p className="text-sm">5. Check Driver Dashboard shows assigned batch</p>
              </div>
            </TestStep>

            <TestStep
              id="driver-3"
              title="Route Generation & Navigation"
              description="Test Google Maps integration and route optimization"
              isCompleted={checkedSteps.includes('driver-3')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. As driver, pick up assigned batch</p>
                <p className="text-sm">2. Click "Open Route" button</p>
                <p className="text-sm">3. Verify Google Maps opens with optimized route</p>
                <p className="text-sm">4. Test individual "Navigate" buttons for each delivery</p>
                <p className="text-sm">5. Verify embedded map shows correct location</p>
              </div>
            </TestStep>

            <TestStep
              id="driver-4"
              title="Delivery Confirmation"
              description="Test photo upload and delivery completion"
              isCompleted={checkedSteps.includes('driver-4')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. Click "Take Photo & Confirm" for a delivery</p>
                <p className="text-sm">2. Upload a sample photo</p>
                <p className="text-sm">3. Verify delivery status changes to "delivered"</p>
                <p className="text-sm">4. Check that photo URL is saved</p>
                <p className="text-sm">5. Complete all deliveries in batch</p>
                <p className="text-sm">6. Verify batch status becomes "completed"</p>
              </div>
            </TestStep>
          </TabsContent>

          <TabsContent value="admin" className="space-y-4">
            <TestStep
              id="admin-1"
              title="Admin Dashboard Access"
              description="Test admin role assignment and dashboard functionality"
              isCompleted={checkedSteps.includes('admin-1')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. Sign in as admin@test.com</p>
                <p className="text-sm">2. If not admin, system will auto-promote first user</p>
                <p className="text-sm">3. Access Admin Panel from sidebar</p>
                <p className="text-sm">4. Verify all stats display correctly</p>
              </div>
            </TestStep>

            <TestStep
              id="admin-2"
              title="User Management"
              description="Test user role modification and management"
              isCompleted={checkedSteps.includes('admin-2')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. Go to Users tab in Admin Panel</p>
                <p className="text-sm">2. Click "Edit" on any user</p>
                <p className="text-sm">3. Change user_type and role</p>
                <p className="text-sm">4. Save changes and verify they persist</p>
                <p className="text-sm">5. Test bulk operations if available</p>
              </div>
            </TestStep>

            <TestStep
              id="admin-3"
              title="Kitchen Dashboard Operations"
              description="Test meal preparation and batch management"
              isCompleted={checkedSteps.includes('admin-3')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. Navigate to Kitchen Dashboard</p>
                <p className="text-sm">2. View today's delivery requirements</p>
                <p className="text-sm">3. Create delivery batches</p>
                <p className="text-sm">4. Assign drivers to batches</p>
                <p className="text-sm">5. Test batch status updates</p>
              </div>
            </TestStep>

            <TestStep
              id="admin-4"
              title="System Analytics"
              description="Test reporting and analytics features"
              isCompleted={checkedSteps.includes('admin-4')}
            >
              <div className="space-y-3">
                <p className="text-sm">1. Check all tabs in Admin Panel</p>
                <p className="text-sm">2. Verify subscription data accuracy</p>
                <p className="text-sm">3. Review commission payments</p>
                <p className="text-sm">4. Test data filtering and sorting</p>
                <p className="text-sm">5. Verify revenue calculations</p>
              </div>
            </TestStep>
          </TabsContent>
        </Tabs>

        <Card className="mt-8 bg-green-50 border-green-200">
          <CardContent className="p-6">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              Testing Progress: {checkedSteps.length}/20 Steps Completed
            </h3>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full transition-all duration-300" 
                style={{ width: `${(checkedSteps.length / 20) * 100}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Complete all testing scenarios to ensure system reliability
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}