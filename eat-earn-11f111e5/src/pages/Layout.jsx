

import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  Home,
  Utensils,
  Wallet,
  Users,
  Settings,
  Bell,
  User,
  Menu,
  X,
  Calendar,
  Truck,      // Added Truck import for Driver Dashboard
  ChefHat,    // Added ChefHat import for Kitchen Dashboard
  LogOut // Added LogOut icon
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { User as UserEntity, ReferralCode } from "@/api/entities"; // Import ReferralCode
import { Badge } from "@/components/ui/badge";

const customerItems = [
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: Home,
  },
  {
    title: "Meal Plans",
    url: createPageUrl("MealPlans"),
    icon: Utensils,
  },
  {
    title: "My Subscriptions",
    url: createPageUrl("MySubscriptions"),
    icon: Calendar,
  },
  {
    title: "My Wallet",
    url: createPageUrl("Wallet"),
    icon: Wallet,
  },
  {
    title: "Referrals",
    url: createPageUrl("Referrals"),
    icon: Users,
  },
];

const adminItems = [
  {
    title: "Admin Panel",
    url: createPageUrl("Admin"),
    icon: Settings,
  },
  {
    title: "Kitchen Dashboard", // New item for admin
    url: createPageUrl("KitchenDashboard"),
    icon: ChefHat,
  }
];

const driverItems = [
  {
    title: "Driver Dashboard", // New item for driver
    url: createPageUrl("DriverDashboard"),
    icon: Truck,
  }
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [user, setUser] = React.useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    const loadUser = async () => {
      try {
        let userData = await UserEntity.me();
        let userReferralCode = userData.referral_code;

        // Check if user is missing a referral code and generate one
        if (userData && !userReferralCode) {
          userReferralCode = `EAT${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
          await UserEntity.updateMyUserData({ referral_code: userReferralCode });
          // Update the local user object to reflect the change immediately
          userData.referral_code = userReferralCode;
        }

        // Sync with the public ReferralCode entity
        if (userReferralCode && userData) {
          const existingCodes = await ReferralCode.filter({ user_id: userData.id });
          if (existingCodes.length === 0) {
            await ReferralCode.create({
              code: userReferralCode,
              user_id: userData.id,
              user_full_name: userData.full_name,
            });
          }
        }

        setUser(userData);
      } catch (error) {
        console.log("User not authenticated");
      }
    };
    
    loadUser();
  }, [location.pathname]); // Re-run on page change to ensure data is fresh

  const getNavItems = () => {
    if (!user) {
      // Show only Dashboard and Meal Plans for logged out users or users whose type is not defined
      return customerItems.slice(0, 2);
    }

    let items = [];
    // Determine base items by user_type
    switch (user.user_type) {
      case 'driver':
        items = driverItems;
        break;
      case 'admin':
      case 'customer':
      default:
        items = customerItems;
        break;
    }

    // Add admin items if the user has the admin platform role
    if (user.role === 'admin') {
      // Use a Set to avoid duplicates if a user is both customer and admin
      const allItems = [...items, ...adminItems];
      const uniqueItems = Array.from(new Set(allItems.map(a => a.title)))
        .map(title => allItems.find(a => a.title === title));
      return uniqueItems;
    }

    return items;
  };

  const allItems = getNavItems();

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-gradient-to-br from-cream-50 to-orange-50">
        {/* Desktop Sidebar */}
        <Sidebar className="border-r border-emerald-100 bg-white/80 backdrop-blur-sm hidden lg:flex">
          <SidebarHeader className="border-b border-emerald-100 p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                <Utensils className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-xl text-gray-900">Eat & Earn</h2>
                <p className="text-sm text-emerald-600 font-medium">Tiffin Services</p>
              </div>
            </div>
          </SidebarHeader>

          <SidebarContent className="p-4">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-2">
                  {allItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        className={`hover:bg-emerald-50 hover:text-emerald-700 transition-all duration-200 rounded-xl p-3 ${
                          location.pathname === item.url
                            ? 'bg-emerald-50 text-emerald-700 shadow-sm border border-emerald-100'
                            : 'text-gray-600'
                        }`}
                      >
                        <Link to={item.url} className="flex items-center gap-3">
                          <item.icon className="w-5 h-5" />
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            {user && user.user_type === 'customer' && ( // Only show wallet balance for customers
              <SidebarGroup className="mt-8">
                <div className="px-3 py-4 bg-gradient-to-r from-emerald-50 to-orange-50 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Wallet className="w-4 h-4 text-emerald-600" />
                    <span className="text-sm font-medium text-gray-700">Wallet Balance</span>
                  </div>
                  <div className="text-2xl font-bold text-emerald-700">
                    ${user.wallet_balance?.toFixed(2) || '0.00'}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Total Earned: ${user.total_earned?.toFixed(2) || '0.00'}
                  </div>
                </div>
              </SidebarGroup>
            )}
          </SidebarContent>

          <SidebarFooter className="border-t border-emerald-100 p-6">
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-500 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">
                      {user.full_name}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    {user.user_type === 'customer' && ( // Only show referral code for customers
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 text-xs">
                          {user.referral_code}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => UserEntity.logout()}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            ) : (
              <Button
                onClick={() => UserEntity.login()}
                className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
              >
                Sign In
              </Button>
            )}
          </SidebarFooter>
        </Sidebar>

        {/* Mobile Menu Button */}
        <div className="lg:hidden fixed top-4 left-4 z-50">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="bg-white/90 backdrop-blur-sm border-emerald-200"
          >
            {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </Button>
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setIsMobileMenuOpen(false)}>
            <div className="fixed left-0 top-0 h-full w-80 bg-white shadow-xl flex flex-col" onClick={(e) => e.stopPropagation()}>
              <div className="p-6 border-b border-emerald-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center">
                    <Utensils className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="font-bold text-xl text-gray-900">Eat & Earn</h2>
                    <p className="text-sm text-emerald-600">Tiffin Services</p>
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-2 flex-1 overflow-y-auto">
                {allItems.map((item) => (
                  <Link
                    key={item.title}
                    to={item.url}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                      location.pathname === item.url
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'text-gray-600 hover:bg-emerald-50 hover:text-emerald-700'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.title}</span>
                  </Link>
                ))}
              </div>
              <div className="p-4 border-t border-emerald-100">
                {user ? (
                   <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      UserEntity.logout();
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                ) : (
                  <Button
                    onClick={() => UserEntity.login()}
                    className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
                  >
                    Sign In
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-h-screen">
          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}

