import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "./ui/card";

export default function InterviewAvatarSection() {
  return (
    <section id="live-avatar" className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-serif text-4xl lg:text-5xl font-bold text-gray-800 mb-6">
            Interview Me!
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Interview me before our actual interview! Test my knowledge, ask about my experience, 
            and get a feel for how I communicate and think.
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <Card className="shadow-2xl overflow-hidden">
              <CardContent className="p-0">
                <div className="aspect-video w-full">
                  <iframe
                    src="https://labs.heygen.com/guest/streaming-embed?share=eyJxdWFsaXR5IjoiaGlnaCIsImF2YXRhck5hbWUiOiIwZTFjZGRhOTE2NzE0YTU2OGVlMTQ2NWM3%0D%0ANGYzZTYxYiIsInByZXZpZXdJbWciOiJodHRwczovL2ZpbGVzMi5oZXlnZW4uYWkvYXZhdGFyL3Yz%0D%0ALzBlMWNkZGE5MTY3MTRhNTY4ZWUxNDY1Yzc0ZjNlNjFiL2Z1bGwvMi4yL3ByZXZpZXdfdGFyZ2V0%0D%0ALndlYnAiLCJuZWVkUmVtb3ZlQmFja2dyb3VuZCI6ZmFsc2UsImtub3dsZWRnZUJhc2VJZCI6IjAw%0D%0AZmI5ZDRlZGFjNDQ1ZGRhYzNlYzFmNDJkNjBmZWUyIiwidXNlcm5hbWUiOiJzYW1lZXJjaG9wcmE4%0D%0ANCIsImFwaUtleSI6IjJkNzAzYjZjMzM4YzQwNzY5ZjM3OTkxMDc1ZWI0ZjgyLWExN2IxN2Q2OWRi%0D%0ANTQyOWZhNzVkZWEwNzQ4MzIwOWEyIiwiYXV0b0Rpc2Nvbm5lY3RUaW1lIjowfQ%3D%3D"
                    className="w-full h-full border-none"
                    allow="camera; microphone; autoplay; encrypted-media; fullscreen; display-capture"
                    allowFullScreen
                    title="Interview Avatar"
                  />
                </div>
              </CardContent>
            </Card>
          </motion.div>
          

        </div>
      </div>
    </section>
  );
}