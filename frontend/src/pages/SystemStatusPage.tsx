import { Link } from 'react-router-dom';
import { CheckCircle2, Database, Monitor, Wifi, Clock } from 'lucide-react';

export default function SystemStatusPage() {
  const today = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center overflow-hidden" style={{ background: '#0A0A0F' }}>
        {/* Gradient Orbs Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="gradient-orb gradient-orb-purple w-[600px] h-[600px] -top-40 -left-40 animate-orb-float"></div>
          <div className="gradient-orb gradient-orb-cyan w-[500px] h-[500px] top-1/3 right-0 animate-orb-float" style={{ animationDelay: '-5s' }}></div>
          <div className="gradient-orb gradient-orb-indigo w-[400px] h-[400px] bottom-0 left-1/3 animate-orb-float" style={{ animationDelay: '-10s' }}></div>
        </div>

        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
          <div className="text-center">
            {/* Badge */}
            <div className="premium-badge mb-6 inline-flex items-center space-x-2 px-4 py-2 bg-[#111118] rounded-full border border-white/10">
              <CheckCircle2 className="w-4 h-4" />
              System Status
            </div>

            <h1 className="text-display font-extrabold text-white mb-6 leading-tight">
              System Status
            </h1>
            <p className="text-lg text-[#94A3B8] mb-8 max-w-xl mx-auto leading-relaxed">
              Real-time status of all QuizGenius services and components
            </p>
          </div>
        </div>
      </section>

      {/* Content Sections */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Status Overview */}
          <div className="mb-12">
            <h2 className="text-h2 font-bold text-white mb-6">
              Service Status
            </h2>
            <p className="text-[#94A3B8] mb-6">
              Current operational status of all QuizGenius systems
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* API Server */}
              <div className="status-card p-6 bg-[#111118] rounded-xl border border-white/5 flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <Database className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">API Server</h3>
                  <p className="flex items-center space-x-2 text-xs">
                    <span className="w-3 h-3 bg-green-500 rounded-full mr-1"></span>
                    <span className="text-green-400 font-medium">Operational</span>
                  </p>
                </div>
              </div>
              
              {/* AI Generation */}
              <div className="status-card p-6 bg-[#111118] rounded-xl border border-white/5 flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <Monitor className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">AI Generation</h3>
                  <p className="flex items-center space-x-2 text-xs">
                    <span className="w-3 h-3 bg-green-500 rounded-full mr-1"></span>
                    <span className="text-green-400 font-medium">Operational</span>
                  </p>
                </div>
              </div>
              
              {/* Database */}
              <div className="status-card p-6 bg-[#111118] rounded-xl border border-white/5 flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <Wifi className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">Database</h3>
                  <p className="flex items-center space-x-2 text-xs">
                    <span className="w-3 h-3 bg-green-500 rounded-full mr-1"></span>
                    <span className="text-green-400 font-medium">Operational</span>
                  </p>
                </div>
              </div>
              
              {/* Frontend */}
              <div className="status-card p-6 bg-[#111118] rounded-xl border border-white/5 flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">Frontend</h3>
                  <p className="flex items-center space-x-2 text-xs">
                    <span className="w-3 h-3 bg-green-500 rounded-full mr-1"></span>
                    <span className="text-green-400 font-medium">Operational</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Uptime Section */}
          <div className="mb-12">
            <h2 className="text-h2 font-bold text-white mb-6">
              System Uptime
            </h2>
            <div className="uptime-card p-8 bg-[#111118] rounded-xl border border-white/5 text-center">
              <div className="flex flex-col items-center space-y-4">
                <div className="text-5xl font-extrabold bg-gradient-to-r from-[#6366F1] to-cyan-400 bg-clip-text text-transparent mb-2">
                  99.9%
                </div>
                <div className="text-lg font-semibold text-white">Monthly Uptime</div>
                <div className="text-sm text-[#94A3B8]">
                  <Clock className="w-4 h-4 mr-2 text-[#64748B]" /> Last checked: {today}
                </div>
              </div>
            </div>
          </div>

          {/* Incident History */}
          <div>
            <h2 className="text-h2 font-bold text-white mb-6">
              Recent Incidents
            </h2>
            <p className="text-[#94A3B8] mb-6">
              No incidents reported in the past 30 days
            </p>
            <div className="incident-history p-6 bg-[#111118] rounded-xl border border-white/5">
              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">All Systems Operational</h3>
                  <p className="text-[#94A3B8]">
                    All QuizGenius services are functioning normally with no reported issues.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}