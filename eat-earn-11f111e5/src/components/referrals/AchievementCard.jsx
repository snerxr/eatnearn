import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, CheckCircle, Eye } from "lucide-react";
import { motion } from "framer-motion";

export default function AchievementCard({ achievement, onAcknowledge, acknowledging }) {
  const getBadgeColor = (type) => {
    switch (type) {
      case 'referral_milestone': return 'from-emerald-400 to-emerald-600';
      case 'earning_milestone': return 'from-orange-400 to-orange-600';
      case 'loyalty_milestone': return 'from-purple-400 to-purple-600';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="relative overflow-hidden border-2 border-yellow-200 bg-gradient-to-br from-yellow-50 to-amber-50">
        {!achievement.is_claimed && (
          <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full animate-pulse"></div>
        )}
        
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 bg-gradient-to-br ${getBadgeColor(achievement.achievement_type)} rounded-full flex items-center justify-center shadow-lg`}>
              <span className="text-3xl">{achievement.badge_emoji}</span>
            </div>
            
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-gray-900 text-lg">{achievement.achievement_name}</h4>
                  <p className="text-sm text-gray-600">
                    {achievement.achievement_description}
                  </p>
                </div>
                
                {achievement.is_claimed && (
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                )}
              </div>
              
              {!achievement.is_claimed && (
                <div className="flex justify-end mt-2">
                  <Button
                    size="sm"
                    onClick={() => onAcknowledge(achievement)}
                    disabled={acknowledging === achievement.id}
                    className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                  >
                    {acknowledging === achievement.id ? (
                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                    ) : (
                      <>
                        <Eye className="w-3 h-3 mr-1" />
                        Acknowledge
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}