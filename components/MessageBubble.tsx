"use client";
import { motion } from "framer-motion";

export const MessageBubble = ({ sender, text }: { sender: string; text: string }) => {
  const isChatGPT = sender === "ChatGPT";
  
  return (
    <motion.div
      initial={{ opacity: 0, x: isChatGPT ? 50 : -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`flex flex-col ${isChatGPT ? "items-end" : "items-start"}`}
    >
      <div className={`
        max-w-[75%] p-4 rounded-xl text-sm leading-relaxed
        ${isChatGPT 
          ? "bg-emerald-950 border border-emerald-500/50 text-emerald-50" 
          : "bg-blue-950 border border-blue-500/50 text-blue-50"}
      `}>
        <span className="font-mono text-[10px] opacity-50 block mb-2">
          SOURCE: {sender.toUpperCase()}
        </span>
        {text}
      </div>
    </motion.div>
  );
};