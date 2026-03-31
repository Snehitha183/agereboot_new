import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Target, Plus, Calendar, Users, Trophy, Clock, CheckCircle, X } from "lucide-react";
import { toast } from "sonner";

const STATUS_COLORS = { active: "#10B981", upcoming: "#6366F1", completed: "#64748B", paused: "#D97706" };
const DIMENSIONS = ["Bio-Resilience", "Physical Fitness", "Cognitive Agility", "Sleep & Recovery", "Balanced Lifestyle"];

export default function CorpProgrammesPage() {
  const [programmes, setProgrammes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", type: "challenge", target_dimension: DIMENSIONS[0], duration_days: 30, reward_healthcoins: 500 });

  useEffect(() => {
    api.get("/corporate/programmes").then(r => setProgrammes(r.data.programmes || [])).finally(() => setLoading(false));
  }, []);

  const handleCreate = async () => {
    if (!form.name) return toast.error("Name required");
    try {
      const { data } = await api.post("/corporate/programmes", form);
      setProgrammes(p => [data, ...p]);
      setShowCreate(false);
      setForm({ name: "", type: "challenge", target_dimension: DIMENSIONS[0], duration_days: 30, reward_healthcoins: 500 });
      toast.success("Programme created");
    } catch { toast.error("Failed to create"); }
  };

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-12 h-12 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-5 animate-in fade-in duration-500" data-testid="corp-programmes-page">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Wellness <span className="text-indigo-400">Programmes</span></h1>
          <p className="font-mono text-[10px] text-slate-500 tracking-wider">{programmes.length} PROGRAMMES &bull; CHALLENGE & PROGRAMME MANAGEMENT</p>
        </div>
        <Button data-testid="create-programme-btn" onClick={() => setShowCreate(true)} size="sm" className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs gap-1"><Plus size={14} />New Programme</Button>
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-4 gap-3">
        {["active", "upcoming", "completed", "paused"].map(s => (
          <div key={s} className="rounded-xl border border-white/5 bg-black/20 p-3 text-center">
            <p className="font-mono text-2xl font-black" style={{ color: STATUS_COLORS[s] }}>{programmes.filter(p => p.status === s).length}</p>
            <p className="font-mono text-[7px] text-slate-500 uppercase capitalize">{s}</p>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" data-testid="create-programme-modal">
          <div className="w-full max-w-md bg-[#0D0D12] border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-white">Create Programme</h3>
              <button onClick={() => setShowCreate(false)} className="text-slate-500 hover:text-white"><X size={16} /></button>
            </div>
            <input data-testid="prog-name" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Programme name"
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white text-xs focus:border-indigo-500 focus:outline-none" />
            <div className="grid grid-cols-2 gap-3">
              <select data-testid="prog-type" value={form.type} onChange={e => setForm(f => ({...f, type: e.target.value}))} className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white text-xs focus:border-indigo-500 focus:outline-none">
                <option value="challenge">Challenge</option>
                <option value="programme">Programme</option>
              </select>
              <select data-testid="prog-dim" value={form.target_dimension} onChange={e => setForm(f => ({...f, target_dimension: e.target.value}))} className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white text-xs focus:border-indigo-500 focus:outline-none">
                {DIMENSIONS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-mono text-[8px] text-slate-500 uppercase">Duration (days)</label>
                <input data-testid="prog-days" type="number" value={form.duration_days} onChange={e => setForm(f => ({...f, duration_days: parseInt(e.target.value) || 0}))}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white text-xs focus:border-indigo-500 focus:outline-none mt-1" />
              </div>
              <div>
                <label className="font-mono text-[8px] text-slate-500 uppercase">HealthCoins Reward</label>
                <input data-testid="prog-coins" type="number" value={form.reward_healthcoins} onChange={e => setForm(f => ({...f, reward_healthcoins: parseInt(e.target.value) || 0}))}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white text-xs focus:border-indigo-500 focus:outline-none mt-1" />
              </div>
            </div>
            <Button data-testid="prog-submit" onClick={handleCreate} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs">Create Programme</Button>
          </div>
        </div>
      )}

      {/* Programme Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {programmes.map(prog => (
          <div key={prog.id} className="rounded-xl border border-white/5 bg-black/20 backdrop-blur-sm p-5 hover:bg-white/[0.02] transition-all group" data-testid={`prog-${prog.id}`}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-indigo-500/10">
                  <Target size={16} className="text-indigo-400" />
                </div>
                <div>
                  <p className="font-body text-xs font-medium text-white">{prog.name}</p>
                  <Badge className="font-mono text-[6px]" style={{ backgroundColor: STATUS_COLORS[prog.status] + "15", color: STATUS_COLORS[prog.status] }}>{prog.status}</Badge>
                </div>
              </div>
              <Badge className="font-mono text-[6px] bg-white/5 text-slate-400 capitalize">{prog.type}</Badge>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-slate-400">
                <Target size={10} /><span className="font-mono text-[9px]">{prog.target_dimension}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <Clock size={10} /><span className="font-mono text-[9px]">{prog.duration_days} days</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <Trophy size={10} /><span className="font-mono text-[9px]">{prog.reward_healthcoins} HealthCoins</span>
              </div>
            </div>

            {/* Progress bar */}
            {prog.enrolled > 0 && (
              <div className="mt-3 pt-3 border-t border-white/5">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="font-mono text-[8px] text-slate-500">{prog.enrolled} enrolled</span>
                  <span className="font-mono text-[8px] text-emerald-400">{prog.completed} completed</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all" style={{ width: `${prog.enrolled > 0 ? Math.round((prog.completed / prog.enrolled) * 100) : 0}%` }} />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
