"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Trash2, Copy, Check, ChevronDown, ChevronUp, Zap } from "lucide-react";
import { toast } from "sonner";

type FormData = {
  url: string;
  method: string;
  bearerToken: string;
  payload: string;
  useProxy: boolean;
};

export default function ApiCaller() {
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const { register, handleSubmit, reset, watch } = useForm<FormData>({
    defaultValues: {
      method: "GET",
      url: "",
      bearerToken: "",
      payload: "",
      useProxy: true,
    },
  });

  const useProxy = watch("useProxy");

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setResponse(null);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Accept: "application/json",
      };

      if (data.bearerToken) {
        headers["Authorization"] = `Bearer ${data.bearerToken}`;
      }

      let targetUrl = data.url;
      let bodyObj: any = undefined;

      if (data.payload) {
        try {
          bodyObj = JSON.parse(data.payload);
        } catch (e) {
          toast.error("Invalid JSON payload");
          setLoading(false);
          return;
        }
      }

      const startTime = performance.now();
      let res: Response;

      if (data.useProxy) {
        res = await fetch("/api/proxy", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            url: targetUrl,
            method: data.method,
            headers: headers,
            body: bodyObj,
          }),
        });
      } else {
        if (data.method === "GET" && bodyObj) {
          const queryParams = new URLSearchParams(bodyObj).toString();
          targetUrl += (targetUrl.includes("?") ? "&" : "?") + queryParams;
        }
        res = await fetch(targetUrl, {
          method: data.method,
          headers,
          body: data.method !== "GET" ? JSON.stringify(bodyObj) : undefined,
        });
      }

      const endTime = performance.now();
      const responseData = await res.json();

      // If using proxy, the structure is slightly different
      if (data.useProxy) {
        setResponse({
          status: responseData.status,
          statusText: responseData.statusText,
          time: Math.round(endTime - startTime),
          data: responseData.data,
        });
      } else {
        setResponse({
          status: res.status,
          statusText: res.statusText,
          time: Math.round(endTime - startTime),
          data: responseData,
        });
      }
      
      toast.success(`Request completed: ${data.useProxy ? responseData.status : res.status}`);
    } catch (error: any) {
      setResponse({
        error: error.message,
      });
      toast.error("Request failed");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!response) return;
    navigator.clipboard.writeText(JSON.stringify(response.data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.info("Response copied to clipboard");
  };

  return (
    <div className="max-w-5xl mx-auto">
      <header className="mb-8">
        <h2 className="text-3xl font-bold mb-2">API Caller</h2>
        <p className="text-slate-400">Test endpoints with custom payloads and auth tokens.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Request Panel */}
        <section className="glass p-6 rounded-2xl border border-slate-800">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="flex gap-4">
              <div className="w-1/3">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Method</label>
                <select
                  {...register("method")}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="PATCH">PATCH</option>
                  <option value="DELETE">DELETE</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Endpoint URL</label>
                <input
                  {...register("url", { required: true })}
                  placeholder="https://api.example.com/v1/..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Bearer Token</label>
              <input
                {...register("bearerToken")}
                placeholder="Enter token without 'Bearer' prefix"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Payload (JSON)</label>
              <textarea
                {...register("payload")}
                placeholder='{ "key": "value" }'
                rows={6}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono text-sm"
              />
            </div>

            <div className="flex items-center gap-2 p-3 bg-blue-900/10 border border-blue-500/20 rounded-xl">
              <input
                type="checkbox"
                id="useProxy"
                {...register("useProxy")}
                className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="useProxy" className="text-sm text-slate-300 cursor-pointer flex-1">
                Use Server Proxy <span className="text-xs text-slate-500">(Bypass CORS)</span>
              </label>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Send size={18} />
                    Send Request
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  reset();
                  setResponse(null);
                }}
                className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl transition-all"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </form>
        </section>

        {/* Response Panel */}
        <section className="glass rounded-2xl border border-slate-800 flex flex-col overflow-hidden min-h-[500px]">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/30">
            <h3 className="text-sm font-semibold text-slate-400">Response</h3>
            {response && (
              <div className="flex items-center gap-4">
                <span className={`text-xs font-bold px-2 py-1 rounded ${
                  response.status < 300 ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
                }`}>
                  {response.status} {response.statusText}
                </span>
                <span className="text-xs text-slate-500">{response.time}ms</span>
                <button
                  onClick={copyToClipboard}
                  className="p-1.5 hover:bg-slate-800 rounded transition-all text-slate-400 hover:text-white"
                >
                  {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                </button>
              </div>
            )}
          </div>
          <div className="flex-1 p-4 overflow-auto font-mono text-xs bg-black/40">
            <AnimatePresence mode="wait">
              {response ? (
                <motion.pre
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-blue-300"
                >
                  {JSON.stringify(response.data || response.error, null, 2)}
                </motion.pre>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 italic">
                  <Zap size={48} className="mb-4 opacity-10" />
                  <p>Send a request to see the response here</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </div>
    </div>
  );
}
