/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  ShieldAlert, 
  Trophy, 
  ClipboardList, 
  Search, 
  Settings, 
  ChevronRight,
  Plus,
  Bell,
  UserPlus,
  FileText,
  Activity,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface Stats {
  members: number;
  pendingTasks: number;
  activeWarnings: number;
  avgCommitment: number;
}

interface Member {
  id: number;
  full_name: string;
  email: string;
  role_name: string;
  department_name: string;
  commitment_score: number;
  status: string;
}

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      active 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

const StatCard = ({ label, value, icon: Icon, color }: { label: string, value: string | number, icon: any, color: string }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
        <Icon className={color.replace('bg-', 'text-')} size={24} />
      </div>
      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</span>
    </div>
    <div className="text-3xl font-bold text-slate-900">{value}</div>
  </div>
);

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<Stats | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [language, setLanguage] = useState<'EN' | 'AR'>('EN');

  useEffect(() => {
    fetchStats();
    fetchMembers();
  }, []);

  const fetchStats = async () => {
    const res = await fetch('/api/stats');
    const data = await res.json();
    setStats(data);
  };

  const fetchMembers = async () => {
    const res = await fetch('/api/members');
    const data = await res.json();
    setMembers(data);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard label="Total Members" value={stats?.members || 0} icon={Users} color="bg-blue-600" />
              <StatCard label="Pending Tasks" value={stats?.pendingTasks || 0} icon={ClipboardList} color="bg-amber-600" />
              <StatCard label="Active Warnings" value={stats?.activeWarnings || 0} icon={ShieldAlert} color="bg-rose-600" />
              <StatCard label="Avg Commitment" value={`${Math.round(stats?.avgCommitment || 0)}%`} icon={Activity} color="bg-emerald-600" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-slate-900">Recent Members</h3>
                  <button onClick={() => setActiveTab('members')} className="text-indigo-600 text-sm font-medium hover:underline">View All</button>
                </div>
                <div className="space-y-4">
                  {members.slice(0, 5).map(member => (
                    <div key={member.id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition-colors">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                          {member.full_name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">{member.full_name}</div>
                          <div className="text-xs text-slate-500">{member.role_name} • {member.department_name}</div>
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                        member.commitment_score > 80 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {member.commitment_score}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-6">Governance Alerts</h3>
                <div className="space-y-4">
                  <div className="flex items-start space-x-4 p-4 bg-rose-50 rounded-xl border border-rose-100">
                    <ShieldAlert className="text-rose-600 mt-1" size={20} />
                    <div>
                      <div className="font-bold text-rose-900">Critical: Low Commitment</div>
                      <div className="text-sm text-rose-700">3 members have fallen below the 60% commitment threshold.</div>
                    </div>
                  </div>
                  <div className="flex items-start space-x-4 p-4 bg-amber-50 rounded-xl border border-amber-100">
                    <Bell className="text-amber-600 mt-1" size={20} />
                    <div>
                      <div className="font-bold text-amber-900">Membership Review</div>
                      <div className="text-sm text-amber-700">The current admission cycle ends in 2 days.</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'members':
        return (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-bottom border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-slate-900">Member Directory</h2>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="Search members..." 
                    className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  />
                </div>
                <button className="bg-indigo-600 text-white px-4 py-2 rounded-xl flex items-center space-x-2 hover:bg-indigo-700 transition-colors">
                  <UserPlus size={18} />
                  <span>Add Member</span>
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                  <tr>
                    <th className="px-6 py-4">Member</th>
                    <th className="px-6 py-4">Role & Dept</th>
                    <th className="px-6 py-4">Commitment</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {members.map(member => (
                    <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
                            {member.full_name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900">{member.full_name}</div>
                            <div className="text-xs text-slate-500">{member.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-slate-900">{member.role_name}</div>
                        <div className="text-xs text-slate-500">{member.department_name}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="w-full max-w-[100px] bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${member.commitment_score > 80 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                            style={{ width: `${member.commitment_score}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-600 mt-1 block">{member.commitment_score}%</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                          member.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {member.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button className="text-slate-400 hover:text-indigo-600 transition-colors">
                          <Settings size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'constitution':
        return (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">Association Constitution</h2>
              <button className="bg-indigo-600 text-white px-4 py-2 rounded-xl flex items-center space-x-2">
                <Plus size={18} />
                <span>New Amendment</span>
              </button>
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-indigo-600 font-bold">Article {i}</span>
                    <span className="text-xs text-slate-400">v2.4 • Last updated Jan 2026</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">Governance Principles</h3>
                  <p className="text-slate-600 leading-relaxed">
                    The association shall be governed by a board of directors elected by the members. 
                    All decisions must align with the academic excellence mission and maintain moral integrity.
                  </p>
                </div>
              ))}
            </div>
          </div>
        );
      case 'tasks':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">Task Management</h2>
              <button className="bg-indigo-600 text-white px-4 py-2 rounded-xl flex items-center space-x-2">
                <Plus size={18} />
                <span>New Task</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {['Pending', 'In Progress', 'Completed'].map(status => (
                <div key={status} className="bg-slate-100/50 p-4 rounded-2xl border border-slate-200">
                  <h3 className="font-bold text-slate-700 mb-4 flex items-center justify-between">
                    {status}
                    <span className="text-xs bg-slate-200 px-2 py-0.5 rounded-full">2</span>
                  </h3>
                  <div className="space-y-3">
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                      <div className="text-xs font-bold text-indigo-600 mb-1 uppercase">Research</div>
                      <div className="font-bold text-slate-900 mb-2">Q1 Proposal Draft</div>
                      <div className="text-xs text-slate-500 mb-4">Deadline: 1 March 2026</div>
                      <div className="flex items-center justify-between">
                        <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] font-bold">AS</div>
                        <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">High Priority</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'research':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">Research Division</h2>
              <button className="bg-indigo-600 text-white px-4 py-2 rounded-xl flex items-center space-x-2">
                <Plus size={18} />
                <span>New Project</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">Active</div>
                  <span className="text-xs text-slate-400">Project ID: RES-2026-01</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">AI in Academic Governance</h3>
                <p className="text-slate-600 text-sm mb-6">Investigating the impact of automated decision systems on student association efficiency.</p>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span>Progress</span>
                      <span>65%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full w-[65%]" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-indigo-100 flex items-center justify-center text-[10px] font-bold">M{i}</div>
                      ))}
                    </div>
                    <button className="text-indigo-600 text-xs font-bold hover:underline">View Details</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'settings':
        return (
          <div className="max-w-2xl mx-auto space-y-8">
            <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
              <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center space-x-2">
                <UserPlus className="text-indigo-600" />
                <span>Membership Admission Control</span>
              </h3>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                  <div>
                    <div className="font-bold text-slate-900">Open Membership</div>
                    <div className="text-sm text-slate-500">Allow new students to apply for membership.</div>
                  </div>
                  <button className="w-12 h-6 bg-slate-200 rounded-full relative transition-colors">
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Start Date</label>
                    <input type="date" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">End Date</label>
                    <input type="date" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Eligibility Criteria</label>
                  <textarea 
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl h-32"
                    placeholder="e.g. Minimum GPA 3.0, Active research interest..."
                  />
                </div>
                <button className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors">
                  Save Admission Settings
                </button>
              </div>
            </div>
          </div>
        );
      default:
        return <div className="text-center py-20 text-slate-400">Module under development</div>;
    }
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'} font-sans`}>
      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full bg-white border-r border-slate-100 transition-all duration-300 z-50 ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && (
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black">A</div>
              <span className="font-black text-xl tracking-tight">Academia<span className="text-indigo-600">Gov</span></span>
            </div>
          )}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500">
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="px-4 mt-6 space-y-2">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <SidebarItem icon={Users} label="Members" active={activeTab === 'members'} onClick={() => setActiveTab('members')} />
          <SidebarItem icon={BookOpen} label="Constitution" active={activeTab === 'constitution'} onClick={() => setActiveTab('constitution')} />
          <SidebarItem icon={ShieldAlert} label="Governance" active={activeTab === 'governance'} onClick={() => setActiveTab('governance')} />
          <SidebarItem icon={Trophy} label="Rewards" active={activeTab === 'rewards'} onClick={() => setActiveTab('rewards')} />
          <SidebarItem icon={ClipboardList} label="Tasks" active={activeTab === 'tasks'} onClick={() => setActiveTab('tasks')} />
          <SidebarItem icon={Activity} label="Research" active={activeTab === 'research'} onClick={() => setActiveTab('research')} />
        </nav>

        <div className="absolute bottom-8 left-0 w-full px-4 space-y-2">
          <SidebarItem icon={Settings} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
          <button className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-rose-500 hover:bg-rose-50 transition-all">
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'} p-8`}>
        <header className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-2xl font-black text-slate-900 capitalize">{activeTab}</h1>
            <p className="text-slate-500 text-sm">Welcome back, Administrator. System is healthy.</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center bg-white p-1 rounded-xl border border-slate-100">
              <button 
                onClick={() => setLanguage(language === 'EN' ? 'AR' : 'EN')}
                className="p-2 hover:bg-slate-50 rounded-lg text-slate-600 flex items-center space-x-2"
              >
                <Globe size={18} />
                <span className="text-xs font-bold">{language}</span>
              </button>
              <div className="w-px h-4 bg-slate-200 mx-1" />
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2 hover:bg-slate-50 rounded-lg text-slate-600"
              >
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
            <button className="relative p-2 bg-white border border-slate-100 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
            </button>
            <div className="flex items-center space-x-3 pl-4 border-l border-slate-200">
              <div className="text-right hidden md:block">
                <div className="text-sm font-bold text-slate-900">Dr. Ahmed Salem</div>
                <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">President</div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-200">
                AS
              </div>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
