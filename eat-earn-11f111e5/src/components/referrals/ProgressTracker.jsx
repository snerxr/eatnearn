import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Trophy, Users, Target } from "lucide-react";

export default function ProgressTracker({ referralCount, totalEarnings }) {
  const milestones = [
    { count: 1, name: "The Spark", emoji: "🎯" },
    { count: 5, name: "Network Architect", emoji: "👥" },
    { count: 10, name: "Community Ambassador", emoji: "🌟" },
    { count: 25, name: "Growth Leader", emoji: "👑" },
    { count: 50, name: "Master Connector", emoji: "🏆" },
    { count: 100, name: "Referral Legend", emoji: "🚀" }
  ];

  const getNextMilestone = () => {
    return milestones.find(m => m.count > referralCount) || milestones[milestones.length - 1];
  };

  const getCurrentMilestone = () => {
    return milestones.filter(m => m.count <= referralCount).pop() || { count: 0, name: "Getting Started" };
  };

  const nextMilestone = getNextMilestone();
  const currentMilestone = getCurrentMilestone();
  const progress = referralCount >= 100 ? 100 : (referralCount / nextMilestone.count) * 100;

  return (
    <Card className="shadow-lg border-0 bg-gradient-to-br from-blue-50 to-indigo-50">
      <CardHeader className="border-b border-blue-100">
        <CardTitle className="text-xl font-bold flex items-center gap-2">
          <Trophy className="w-5 h-5 text-blue-500" />
          Your Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Current Status */}
          <div className="text-center">
            <div className="text-3xl mb-2">{currentMilestone.emoji || "🎯"}</div>
            <h3 className="font-bold text-lg">{currentMilestone.name}</h3>
            <p className="text-sm text-gray-600">{referralCount} referrals completed</p>
          </div>

          {/* Progress Bar */}
          {referralCount < 100 && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress to {nextMilestone.name}</span>
                <span>{referralCount}/{nextMilestone.count}</span>
              </div>
              <Progress value={progress} className="h-3" />
              <p className="text-xs text-center text-gray-500">
                {nextMilestone.count - referralCount} more referrals to unlock the next title!
              </p>
            </div>
          )}

          {/* Upcoming Milestones Preview */}
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">Upcoming Titles:</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {milestones.filter(m => m.count > referralCount).slice(0, 4).map((milestone) => (
                <div key={milestone.count} className="flex items-center gap-2 p-2 bg-white rounded-lg">
                  <span>{milestone.emoji}</span>
                  <div>
                    <div className="font-medium">{milestone.count} refs</div>
                    <div className="text-blue-600">{milestone.name}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}