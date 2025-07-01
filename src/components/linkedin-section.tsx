import { motion } from "framer-motion";
import { Card, CardContent } from "./component../ui/card";
import { Button } from "./component../ui/button";
import { Badge } from "./component../ui/badge";
import { 
  Linkedin, 
  ExternalLink, 
  TrendingUp, 
  Users, 
  Award,
  Eye
} from "lucide-react";

export default function LinkedInSection() {
  // These would typically come from LinkedIn API, but for now we'll use static data
  const linkedInStats = {
    connections: "500+",
    followers: "1,200+",
    profileViews: "2,400+",
    postImpressions: "15,000+"
  };

  

  const linkedInUrl = "https://www.linkedin.com/in/sameer-chopra-78721116/";

  return (
    <section id="linkedin" className="py-20 bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center justify-center mb-6">
              <Linkedin className="h-12 w-12 text-blue-600 mr-4" />
              <h2 className="font-serif text-4xl lg:text-5xl font-bold text-gray-800">
                LinkedIn Presence
              </h2>
            </div>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Stay connected with my professional journey, industry insights, and technology leadership perspectives.
            </p>
          </motion.div>
        </div>

        <div className="flex justify-center">
          {/* Profile Overview */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="max-w-md"
          >
            <Card className="h-full shadow-lg">
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl font-bold text-white">SC</span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-gray-800 mb-2">
                    Sameer Chopra
                  </h3>
                  <p className="text-blue-600 font-medium mb-4">
                    Director of Technology
                  </p>
                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white mb-6"
                    onClick={() => window.open(linkedInUrl, '_blank')}
                  >
                    <Linkedin className="h-4 w-4 mr-2" />
                    View LinkedIn Profile
                    <ExternalLink className="h-4 w-4 ml-2" />
                  </Button>
                </div>

                {/* LinkedIn Stats */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Users className="h-4 w-4 text-blue-600 mr-2" />
                      <span className="text-sm text-gray-600">Connections</span>
                    </div>
                    <Badge variant="secondary" className="text-blue-600 bg-blue-100">
                      {linkedInStats.connections}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <TrendingUp className="h-4 w-4 text-blue-600 mr-2" />
                      <span className="text-sm text-gray-600">Followers</span>
                    </div>
                    <Badge variant="secondary" className="text-blue-600 bg-blue-100">
                      {linkedInStats.followers}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Eye className="h-4 w-4 text-blue-600 mr-2" />
                      <span className="text-sm text-gray-600">Profile Views</span>
                    </div>
                    <Badge variant="secondary" className="text-blue-600 bg-blue-100">
                      {linkedInStats.profileViews}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Award className="h-4 w-4 text-blue-600 mr-2" />
                      <span className="text-sm text-gray-600">Post Reach</span>
                    </div>
                    <Badge variant="secondary" className="text-blue-600 bg-blue-100">
                      {linkedInStats.postImpressions}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>


      </div>
    </section>
  );
}