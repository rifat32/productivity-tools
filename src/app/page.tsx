"use client";

import { motion } from "framer-motion";
import { Zap, Code, Terminal, Database, Shield, Globe } from "lucide-react";
import Link from "next/link";

const utils = [
  {
    name: "API Caller",
    description: "Test your APIs with custom payloads, headers, and methods.",
    icon: Zap,
    href: "/api-caller",
    color: "text-yellow-400",
    bg: "bg-yellow-400/10",
  },
  {
    name: "Code Snippets",
    description: "Save and organize your frequently used code snippets.",
    icon: Code,
    href: "/snippets",
    color: "text-blue-400",
    bg: "bg-blue-400/10",
  },
  {
    name: "Terminal",
    description: "A built-in web terminal for quick commands.",
    icon: Terminal,
    href: "/terminal",
    color: "text-green-400",
    bg: "bg-green-400/10",
  },
  {
    name: "Database Tools",
    description: "Manage and visualize your database operations.",
    icon: Database,
    href: "/database",
    color: "text-purple-400",
    bg: "bg-purple-400/10",
  },
  {
    name: "Auth Inspector",
    description: "Inspect and debug JWT tokens and auth flows.",
    icon: Shield,
    href: "/auth",
    color: "text-red-400",
    bg: "bg-red-400/10",
  },
  {
    name: "Webhooks",
    description: "Listen and debug incoming webhook requests.",
    icon: Globe,
    href: "/webhooks",
    color: "text-cyan-400",
    bg: "bg-cyan-400/10",
  },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1 },
};

export default function Dashboard() {
  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-12">
        <h2 className="text-4xl font-bold mb-2">Utility Projects</h2>
        <p className="text-slate-400 text-lg">
          Centralized toolkit for development and debugging.
        </p>
      </header>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {utils.map((util) => (
          <Link key={util.name} href={util.href}>
            <motion.div
              variants={item}
              className="glass-card p-6 rounded-2xl h-full flex flex-col cursor-pointer"
            >
              <div className={`w-12 h-12 rounded-xl ${util.bg} flex items-center justify-center mb-4`}>
                <util.icon className={util.color} size={24} />
              </div>
              <h3 className="text-xl font-semibold mb-2">{util.name}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {util.description}
              </p>
              <div className="mt-auto pt-6 flex items-center text-blue-400 text-sm font-medium">
                Launch Utility
                <svg
                  className="ml-2 w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </div>
            </motion.div>
          </Link>
        ))}
      </motion.div>
    </div>
  );
}
