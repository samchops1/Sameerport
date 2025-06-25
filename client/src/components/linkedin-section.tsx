import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Linkedin, 
  ExternalLink, 
  TrendingUp, 
  Users, 
  Award,
  MessageCircle,
  Share2,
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

  const recentPosts = [
    {
      id: 1,
      excerpt: "Excited to share our latest AI automation project achieved 9000% ROI...",
      engagement: { likes: 45, comments: 12, shares: 8 },
      timeAgo: "2 days ago"
    },
    {
      id: 2,
      excerpt: "Leading cybersecurity transformation - from D+ to A security score in 18 months...",
      engagement: { likes: 62, comments: 18, shares: 15 },
      timeAgo: "1 week ago"
    },
    {
      id: 3,
      excerpt: "Thoughts on the future of AI in enterprise technology leadership...",
      engagement: { likes: 38, comments: 9, shares: 6 },
      timeAgo: "2 weeks ago"
    }
  ];

  const linkedInUrl = "https://linkedin.com/in/sameer-chopra"; // You'll need to update this with your actual LinkedIn URL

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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Overview */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="lg:col-span-1"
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

          {/* Recent Posts */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="lg:col-span-2"
          >
            <Card className="shadow-lg">
              <CardContent className="p-8">
                <h3 className="font-serif text-2xl font-semibold text-gray-800 mb-6">
                  Recent LinkedIn Activity
                </h3>
                <div className="space-y-6">
                  {recentPosts.map((post, index) => (
                    <motion.div
                      key={post.id}
                      initial={{ opacity: 0, x: 30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                      viewport={{ once: true }}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <p className="text-gray-700 mb-3 line-clamp-2">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center">
                            <TrendingUp className="h-4 w-4 mr-1" />
                            {post.engagement.likes}
                          </div>
                          <div className="flex items-center">
                            <MessageCircle className="h-4 w-4 mr-1" />
                            {post.engagement.comments}
                          </div>
                          <div className="flex items-center">
                            <Share2 className="h-4 w-4 mr-1" />
                            {post.engagement.shares}
                          </div>
                        </div>
                        <span className="text-sm text-gray-400">{post.timeAgo}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
                <div className="mt-6 text-center">
                  <Button 
                    variant="outline"
                    onClick={() => window.open(linkedInUrl, '_blank')}
                    className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white"
                  >
                    View All Posts on LinkedIn
                    <ExternalLink className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
          className="mt-12 text-center"
        >
          <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
            <CardContent className="p-8">
              <h3 className="font-serif text-2xl font-semibold mb-4">
                Let's Connect on LinkedIn
              </h3>
              <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
                Join my network to stay updated on technology leadership insights, AI innovations, 
                and cybersecurity best practices. I regularly share industry perspectives and career insights.
              </p>
              <Button 
                size="lg"
                variant="secondary"
                onClick={() => window.open(linkedInUrl, '_blank')}
                className="bg-white text-blue-600 hover:bg-gray-100"
              >
                <Linkedin className="h-5 w-5 mr-2" />
                Connect on LinkedIn
                <ExternalLink className="h-4 w-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}