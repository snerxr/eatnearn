
import React, { useState, useEffect, useCallback } from "react";
import { User, Commission, Achievement } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Share2,
  Copy,
  DollarSign,
  TrendingUp,
  UserPlus,
  Link as LinkIcon,
  Target,
  ArrowRight
} from "lucide-react";
import { motion } from "framer-motion";

// Import our new components
import AchievementCard from "../components/referrals/AchievementCard";
import ProgressTracker from "../components/referrals/ProgressTracker";

export default function Referrals() {
  const [user, setUser] = useState(null);
  const [referredUsers, setReferredUsers] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [acknowledging, setAcknowledging] = useState(null); // Renamed from claiming

  // Removed commissions parameter as it's no longer used for achievement rewards
  const checkForNewAchievements = useCallback(async (userId, referralCount, currentAchievements) => {
    // const totalEarned = commissions.reduce((sum, c) => sum + (c.amount || 0), 0); // This line is no longer needed

    const milestones = [
      { count: 1, name: "The Spark", desc: "You made your first referral!", emoji: "🎯" }, // Removed reward
      { count: 5, name: "Network Architect", desc: "You've referred 5 people!", emoji: "👥" }, // Removed reward
      { count: 10, name: "Community Ambassador", desc: "10 referrals and growing strong!", emoji: "🌟" }, // Removed reward
      { count: 25, name: "Growth Leader", desc: "25 referrals - you're a leader!", emoji: "👑" }, // Removed reward
      { count: 50, name: "Master Connector", desc: "50 referrals achieved!", emoji: "🏆" }, // Removed reward
      { count: 100, name: "Referral Legend", desc: "100 referrals - legendary status!", emoji: "🚀" } // Removed reward
    ];

    let newAchievementCreated = false;
    for (const milestone of milestones) {
      if (referralCount >= milestone.count) {
        // Check if achievement already exists for this user and milestone
        const existingAchievement = currentAchievements.find(a =>
          a.milestone_value === milestone.count && a.achievement_type === 'referral_milestone'
        );

        if (!existingAchievement) {
          await Achievement.create({
            user_id: userId,
            achievement_type: 'referral_milestone',
            achievement_name: milestone.name,
            achievement_description: milestone.desc,
            milestone_value: milestone.count,
            reward_amount: 0, // Set reward_amount to 0 as achievements are now titles
            badge_emoji: milestone.emoji,
            is_claimed: false
          });
          newAchievementCreated = true;
        }
      }
    }

    // Reload achievements only if new ones were created
    if (newAchievementCreated) {
      const updatedAchievements = await Achievement.filter({ user_id: userId }, '-created_date');
      setAchievements(updatedAchievements);
    }
  }, [setAchievements]);

  const loadReferralData = useCallback(async () => {
    try {
      const userData = await User.me();
      setUser(userData);

      // Get users referred by current user (Level 1)
      const level1Users = await User.filter({ referred_by: userData.id });
      setReferredUsers(level1Users);

      // Get all commissions for this user
      const userCommissions = await Commission.filter({ referrer_id: userData.id }, '-created_date');
      setCommissions(userCommissions);

      // Get achievements for this user
      const userAchievements = await Achievement.filter({ user_id: userData.id }, '-created_date');
      setAchievements(userAchievements);

      // Check and create new achievements
      // Removed userCommissions from this call as reward_amount is now 0 and not based on earned amount
      await checkForNewAchievements(userData.id, level1Users.length, userAchievements);

    } catch (error) {
      console.log("Error loading referral data:", error);
    }
    setLoading(false);
  }, [setUser, setReferredUsers, setCommissions, setAchievements, checkForNewAchievements, setLoading]);

  useEffect(() => {
    loadReferralData();
  }, [loadReferralData]);

  // Renamed from claimAchievement to acknowledgeAchievement
  const acknowledgeAchievement = async (achievement) => {
    setAcknowledging(achievement.id); // Changed setClaiming to setAcknowledging
    try {
      // Mark achievement as claimed (acknowledged)
      await Achievement.update(achievement.id, { is_claimed: true });

      // Removed logic for updating user's wallet balance and total earned
      // Removed the alert for earning money

      // Reload data to reflect the acknowledged achievement
      await loadReferralData();
    } catch (error) {
      console.error("Error acknowledging achievement:", error); // Updated error message
      alert("Error acknowledging achievement. Please try again."); // Updated alert message
    }
    setAcknowledging(null); // Changed setClaiming to setAcknowledging
  };

  const copyReferralCode = async () => {
    try {
      await navigator.clipboard.writeText(user?.referral_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.log("Failed to copy");
    }
  };

  const shareReferralCode = () => {
    const shareUrl = `${window.location.origin}?ref=${user?.referral_code}`;
    if (navigator.share) {
      navigator.share({
        title: 'Join Eat & Earn',
        text: `Use my referral code ${user?.referral_code} to get started with delicious tiffin delivery!`,
        url: shareUrl
      });
    } else {
      const shareText = `Join Eat & Earn with my referral code ${user?.referral_code}! Visit: ${shareUrl}`;
      navigator.clipboard.writeText(shareText);
      alert("Referral link copied to clipboard!");
    }
  };

  const getTotalEarned = () => {
    return commissions.reduce((sum, comm) => sum + (comm.amount || 0), 0);
  };

  const getCommissionsByLevel = (level) => {
    return commissions.filter(c => c.level === level);
  };

  const unclaimedAchievements = achievements.filter(a => !a.is_claimed);
  const claimedAchievements = achievements.filter(a => a.is_claimed);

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
            <Users className="w-16 h-16 mx-auto mb-4 text-emerald-500" />
            <h2 className="text-2xl font-bold mb-2">View Your Network</h2>
            <p className="text-gray-600 mb-6">Sign in to see your referrals and earnings</p>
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
            My Referral Network 👥
          </h1>
          {/* Updated header text */}
          <p className="text-gray-600">Build your network and earn titles, status, and commissions</p>
        </div>

        {/* Achievements Section */}
        {unclaimedAchievements.length > 0 && (
          <div className="mb-8">
            {/* Updated section title */}
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              🎉 New Titles Unlocked!
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {unclaimedAchievements.map((achievement) => (
                <AchievementCard
                  key={achievement.id}
                  achievement={achievement}
                  onAcknowledge={acknowledgeAchievement} // Changed onClaim to onAcknowledge
                  acknowledging={acknowledging} // Changed claiming to acknowledging
                />
              ))}
            </div>
          </div>
        )}

        {/* Referral Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-100">Total Referrals</p>
                  <p className="text-3xl font-bold">{referredUsers.length}</p>
                </div>
                <Users className="w-10 h-10 text-emerald-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100">Total Earned</p>
                  <p className="text-3xl font-bold">${getTotalEarned().toFixed(2)}</p>
                </div>
                <DollarSign className="w-10 h-10 text-orange-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100">Level 1</p>
                  <p className="text-3xl font-bold">{getCommissionsByLevel(1).length}</p>
                </div>
                <UserPlus className="w-10 h-10 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100">Levels 2-3</p>
                  <p className="text-3xl font-bold">{getCommissionsByLevel(2).length + getCommissionsByLevel(3).length}</p>
                </div>
                <TrendingUp className="w-10 h-10 text-purple-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-1 space-y-6">
            {/* Progress Tracker */}
            <ProgressTracker
              referralCount={referredUsers.length}
              totalEarnings={getTotalEarned()}
            />

            {/* Share Referral Code Card */}
            <Card className="shadow-lg border-0 bg-gradient-to-br from-emerald-50 to-orange-50">
              <CardHeader className="border-b border-emerald-100">
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <Share2 className="w-5 h-5" />
                  Share Your Code
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="text-center mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <LinkIcon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-bold mb-2">Your Referral Code</h3>
                  <div className="flex items-center gap-2 mb-4">
                    <Input
                      value={user.referral_code}
                      readOnly
                      className="text-center font-bold text-emerald-600"
                    />
                    <Button
                      onClick={copyReferralCode}
                      variant="outline"
                      size="icon"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  {copied && (
                    <p className="text-sm text-emerald-600 font-medium">Copied!</p>
                  )}
                </div>

                <Button
                  onClick={shareReferralCode}
                  className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 mb-4"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Code
                </Button>

                {/* Enhanced sharing options */}
                <div className="space-y-2 text-sm">
                  <div className="p-2 bg-white rounded border">
                    <strong>Share Link:</strong>
                    <br />
                    <code className="text-xs break-all text-blue-600">
                      {window.location.origin}?ref={user.referral_code}
                    </code>
                  </div>
                  <div className="text-gray-600">
                    <p className="font-medium">How it works:</p>
                    <p>• Level 1: $30 per direct referral</p>
                    <p>• Level 2: $10 per 2nd level referral</p>
                    <p>• Level 3: $5 per 3rd level referral</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* NEW: Earning Potential Card */}
            <Card className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
              <CardHeader className="border-b border-gray-100">
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <Target className="w-5 h-5 text-emerald-500" />
                  Earning Example: $2500/Month*
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-sm text-gray-600 mb-4">
                  *This is an example of potential earnings. Actual results may vary based on network growth and activity.
                </p>

                <h4 className="font-semibold mb-2">Example Network Growth:</h4>
                <div className="flex items-center justify-between text-center text-xs font-medium text-gray-600 mb-4">
                  <div className="flex flex-col items-center">
                    <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mb-1">
                      <UserPlus className="w-5 h-5 text-orange-600" />
                    </div>
                    <span>You</span>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-300" />
                  <div className="flex flex-col items-center">
                    <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center mb-1">
                      <Users className="w-5 h-5 text-emerald-600" />
                    </div>
                    <span>Level 1</span>
                  </div>
                   <ArrowRight className="w-5 h-5 text-gray-300" />
                  <div className="flex flex-col items-center">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-1">
                      <Users className="w-5 h-5 text-blue-600" />
                    </div>
                    <span>Level 2</span>
                  </div>
                   <ArrowRight className="w-5 h-5 text-gray-300" />
                  <div className="flex flex-col items-center">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mb-1">
                      <TrendingUp className="w-5 h-5 text-purple-600" />
                    </div>
                    <span>Level 3</span>
                  </div>
                </div>

                <h4 className="font-semibold mb-2">Monthly Earning Example:</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center p-2 bg-emerald-50 rounded-lg">
                    <span><b className="text-emerald-700">Level 1:</b> You refer 10 new people</span>
                    <span className="font-bold text-emerald-700">$300</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-blue-50 rounded-lg">
                    <span><b className="text-blue-700">Level 2:</b> Your network adds 70 people</span>
                    <span className="font-bold text-blue-700">$700</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-purple-50 rounded-lg">
                    <span><b className="text-purple-700">Level 3:</b> Their network adds 300 people</span>
                    <span className="font-bold text-purple-700">$1500</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-dashed">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Example Monthly Total:</span>
                    <span className="text-emerald-600">$2500*</span>
                  </div>
                </div>

                <p className="text-xs text-gray-500 mt-4">
                  <b>Strategy:</b> The key is to help your direct referrals find their own customers. Your success is tied to their success!
                </p>

                <p className="text-xs text-orange-600 mt-2">
                  *Example only. Individual results may vary based on effort and network activity.
                </p>
              </CardContent>
            </Card>

            {/* Achievement History */}
            {claimedAchievements.length > 0 && (
              <Card className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
                <CardHeader>
                  {/* Updated history title */}
                  <CardTitle className="text-lg font-bold">🏆 Earned Titles</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-3">
                    {claimedAchievements.map((achievement) => (
                      <div key={achievement.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                        <span className="text-lg">{achievement.badge_emoji}</span>
                        <div>
                          <p className="font-medium text-sm">{achievement.achievement_name}</p>
                          {/* Displaying description instead of reward_amount */}
                          <p className="text-xs text-gray-600">{achievement.achievement_description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Commission Breakdown */}
            <Card className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Commission Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-emerald-50 rounded-lg">
                    <span className="font-medium">Level 1</span>
                    <span className="font-bold text-emerald-600">
                      ${getCommissionsByLevel(1).reduce((sum, c) => sum + (c.amount || 0), 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                    <span className="font-medium">Level 2</span>
                    <span className="font-bold text-blue-600">
                      ${getCommissionsByLevel(2).reduce((sum, c) => sum + (c.amount || 0), 0).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                    <span className="font-medium">Level 3</span>
                    <span className="font-bold text-purple-600">
                      ${getCommissionsByLevel(3).reduce((sum, c) => sum + (c.amount || 0), 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Referred Users */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg border-0 bg-white/90 backdrop-blur-sm">
              <CardHeader className="border-b border-gray-100">
                <CardTitle className="text-xl font-bold">My Direct Referrals</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {referredUsers.length > 0 ? (
                  <div className="space-y-4">
                    {referredUsers.map((referredUser, index) => (
                      <motion.div
                        key={referredUser.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-4 bg-gray-50 rounded-xl border border-gray-200"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-emerald-500 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold text-sm">
                                {referredUser.full_name?.charAt(0) || 'U'}
                              </span>
                            </div>
                            <div>
                              <p className="font-semibold">{referredUser.full_name}</p>
                              <p className="text-sm text-gray-600">{referredUser.email}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge className="bg-emerald-100 text-emerald-700 mb-1">
                              Level 1
                            </Badge>
                            <p className="text-sm text-gray-600">
                              Joined {new Date(referredUser.created_date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-600 mb-2">No referrals yet</h3>
                    <p className="text-gray-500 mb-4">
                      Share your referral code to start building your network
                    </p>
                    <Button
                      onClick={shareReferralCode}
                      className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700"
                    >
                      Share Code Now
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
