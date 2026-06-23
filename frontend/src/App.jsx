import { useState, useEffect } from 'react'
import { 
  Activity, 
  Leaf, 
  Shield, 
  TrendingUp, 
  Search, 
  X, 
  Award, 
  SlidersHorizontal,
  RefreshCw,
  Building,
  Sparkles,
  ArrowUpDown,
  BookOpen,
  Info
} from 'lucide-react'

export default function App() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedSector, setSelectedSector] = useState('');
  const [sortField, setSortField] = useState('sector_rank');
  const [sortOrder, setSortOrder] = useState('asc');
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [lastUpdated, setLastUpdated] = useState('');

  const fetchData = () => {
    setLoading(true);
    setError(null);
    fetch('http://localhost:5000/api/leaderboard')
      .then(res => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        setLeaderboard(data);
        setLoading(false);
        setLastUpdated(new Date().toLocaleTimeString());
      })
      .catch(err => {
        console.error("Error fetching data:", err);
        setError("Failed to establish websocket/HTTP connection to Supabase backend service. Ensure Express is running on port 5000.");
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Keyboard shortcut: Close modal on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedCompany(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Compute unique sectors dynamically
  const sectors = [...new Set(leaderboard.map(c => c.sector).filter(Boolean))].sort();

  // Sorting controller
  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  // Filter & Sort Logic
  const filteredData = leaderboard
    .filter(company => {
      const matchSearch = 
        company.name?.toLowerCase().includes(search.toLowerCase()) ||
        company.ticker_symbol?.toLowerCase().includes(search.toLowerCase());
      const matchSector = selectedSector === '' || company.sector === selectedSector;
      return matchSearch && matchSector;
    })
    .sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      // Handle null/undefined
      if (valA === undefined || valA === null) return 1;
      if (valB === undefined || valB === null) return -1;

      if (typeof valA === 'string') {
        return sortOrder === 'asc' 
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      } else {
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      }
    });

  // Calculate high-level KPIs dynamically
  const kpis = {
    totalScraped: leaderboard.length,
    avgEsg: leaderboard.length 
      ? Math.round(leaderboard.reduce((sum, c) => sum + (c.total_esg_score || 0), 0) / leaderboard.length) 
      : 0,
    topEnv: leaderboard.length 
      ? [...leaderboard].sort((a, b) => (b.environment_score || 0) - (a.environment_score || 0))[0] 
      : null,
    topGov: leaderboard.length 
      ? [...leaderboard].sort((a, b) => (b.governance_score || 0) - (a.governance_score || 0))[0] 
      : null,
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-blue-600 selection:text-white pb-16">
      
      {/* Glow Effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Global Header */}
      <header className="border-b border-slate-900 bg-slate-900/30 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600/10 p-2.5 rounded-lg border border-blue-500/20">
              <Activity className="text-blue-500 w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white">EquiScore Institutional</h1>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full uppercase tracking-wider">
                  Live Engine
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">National Stock Exchange (NSE) ESG Analytics Indexer</p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            {lastUpdated && (
              <div className="text-slate-400 flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded border border-slate-800">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                Updated: <span className="font-semibold text-slate-200">{lastUpdated}</span>
              </div>
            )}
            <button 
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded border border-slate-700 hover:border-slate-600 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-8">
        
        {/* Error Notification Banner */}
        {error && (
          <div className="mb-8 p-4 bg-red-950/40 border border-red-500/20 rounded-xl flex items-start gap-3">
            <Info className="text-red-400 w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-red-200">System Integration Warning</h4>
              <p className="text-xs text-red-400 mt-1">{error}</p>
              <button 
                onClick={fetchData}
                className="mt-2 text-xs font-semibold text-red-300 hover:text-white underline cursor-pointer"
              >
                Retry Connecting Now
              </button>
            </div>
          </div>
        )}

        {/* High-Level KPIs */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          
          <div className="bg-slate-900/30 border border-slate-850 p-5 rounded-xl bg-gradient-to-br from-blue-600/5 via-transparent to-transparent backdrop-blur-md relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Entities Tracked</p>
                <h3 className="text-3xl font-black mt-2 text-white">{loading ? '...' : kpis.totalScraped}</h3>
              </div>
              <div className="bg-blue-500/10 p-2 rounded-lg text-blue-400">
                <Building className="w-5 h-5" />
              </div>
            </div>
            <p className="text-[11px] text-slate-500 mt-3">Dynamic listings active inside Supabase engine</p>
          </div>

          <div className="bg-slate-900/30 border border-slate-850 p-5 rounded-xl bg-gradient-to-br from-emerald-600/5 via-transparent to-transparent backdrop-blur-md relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Average ESG Index</p>
                <h3 className="text-3xl font-black mt-2 text-white">{loading ? '...' : `${kpis.avgEsg}/100`}</h3>
              </div>
              <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-400">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5">
              <span className="text-[11px] text-slate-500">Mean average for NSE Nifty component profiles</span>
            </div>
          </div>

          <div className="bg-slate-900/30 border border-slate-850 p-5 rounded-xl bg-gradient-to-br from-green-600/5 via-transparent to-transparent backdrop-blur-md relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Env Performance Leader</p>
                <h3 className="text-lg font-bold mt-2.5 truncate max-w-[190px] text-white">
                  {loading || !kpis.topEnv ? '...' : kpis.topEnv.name}
                </h3>
              </div>
              <div className="bg-green-500/10 p-2 rounded-lg text-green-400">
                <Leaf className="w-5 h-5" />
              </div>
            </div>
            <p className="text-[11px] text-green-400 mt-3 font-semibold">
              Score: {loading || !kpis.topEnv ? '...' : `${kpis.topEnv.environment_score} points`}
            </p>
          </div>

          <div className="bg-slate-900/30 border border-slate-850 p-5 rounded-xl bg-gradient-to-br from-indigo-600/5 via-transparent to-transparent backdrop-blur-md relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Governance Leader</p>
                <h3 className="text-lg font-bold mt-2.5 truncate max-w-[190px] text-white">
                  {loading || !kpis.topGov ? '...' : kpis.topGov.name}
                </h3>
              </div>
              <div className="bg-indigo-500/10 p-2 rounded-lg text-indigo-400">
                <Shield className="w-5 h-5" />
              </div>
            </div>
            <p className="text-[11px] text-indigo-400 mt-3 font-semibold">
              Score: {loading || !kpis.topGov ? '...' : `${kpis.topGov.governance_score} points`}
            </p>
          </div>

        </section>

        {/* Filter Controls Panel */}
        <section className="bg-slate-900/40 border border-slate-900 p-4 rounded-xl mb-6 backdrop-blur-md">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3.5 top-3 text-slate-500 w-4 h-4" />
              <input 
                type="text"
                placeholder="Search by company name or ticker..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 pl-10 pr-4 py-2 rounded-lg text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
              />
              {search && (
                <button 
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto items-center">
              <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold shrink-0">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>FILTER SECTOR:</span>
              </div>
              <select
                value={selectedSector}
                onChange={e => setSelectedSector(e.target.value)}
                className="w-full sm:w-56 bg-slate-950 border border-slate-850 py-2 px-3 rounded-lg text-sm text-slate-300 focus:outline-none focus:border-blue-500"
              >
                <option value="">All Sectors</option>
                {sectors.map(sector => (
                  <option key={sector} value={sector}>{sector}</option>
                ))}
              </select>

              {(search || selectedSector || sortField !== 'sector_rank' || sortOrder !== 'asc') && (
                <button
                  onClick={() => {
                    setSearch('');
                    setSelectedSector('');
                    setSortField('sector_rank');
                    setSortOrder('asc');
                  }}
                  className="text-xs text-blue-400 hover:text-blue-300 transition-colors font-medium border border-blue-500/10 bg-blue-500/5 px-3 py-2 rounded-lg hover:bg-blue-500/10 cursor-pointer shrink-0"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Data Grid Section */}
        <section className="bg-slate-900/20 rounded-xl border border-slate-900 overflow-hidden backdrop-blur-md">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900 bg-slate-900/50 text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                  <th className="p-4 w-20 text-center">Rank</th>
                  <th className="p-4 min-w-[240px]">Entity</th>
                  <th className="p-4">Sector</th>
                  
                  {/* Sortable headers */}
                  <th 
                    className="p-4 w-32 cursor-pointer hover:bg-slate-900/70 transition-colors text-center"
                    onClick={() => handleSort('total_esg_score')}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>Total ESG</span>
                      <ArrowUpDown className={`w-3 h-3 ${sortField === 'total_esg_score' ? 'text-blue-400' : 'text-slate-600'}`} />
                    </div>
                  </th>
                  
                  <th 
                    className="p-4 w-32 cursor-pointer hover:bg-slate-900/70 transition-colors text-center"
                    onClick={() => handleSort('environment_score')}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>Env Risk</span>
                      <ArrowUpDown className={`w-3 h-3 ${sortField === 'environment_score' ? 'text-green-400' : 'text-slate-600'}`} />
                    </div>
                  </th>
                  
                  <th 
                    className="p-4 w-32 cursor-pointer hover:bg-slate-900/70 transition-colors text-center"
                    onClick={() => handleSort('governance_score')}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>Gov Risk</span>
                      <ArrowUpDown className={`w-3 h-3 ${sortField === 'governance_score' ? 'text-indigo-400' : 'text-slate-600'}`} />
                    </div>
                  </th>
                  
                  <th className="p-4 w-28 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="p-16 text-center">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <Activity className="w-8 h-8 text-blue-500 animate-spin" />
                        <span className="text-sm font-semibold text-slate-400 animate-pulse">
                          Fetching database schemas and building matrices...
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : filteredData.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-16 text-center text-slate-500 text-sm">
                      No entities matching filters found. Adjust your parameters above.
                    </td>
                  </tr>
                ) : (
                  filteredData.map((company, index) => {
                    const isTopThree = company.sector_rank <= 3;
                    const rankStyle = company.sector_rank === 1
                      ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                      : company.sector_rank === 2
                      ? 'bg-slate-300/10 text-slate-200 border-slate-350/20'
                      : company.sector_rank === 3
                      ? 'bg-amber-600/10 text-amber-500 border-amber-600/20'
                      : 'bg-slate-900 text-slate-400 border-slate-800';

                    return (
                      <tr 
                        key={company.company_id} 
                        className="hover:bg-slate-900/40 transition-colors group cursor-pointer"
                        onClick={() => setSelectedCompany(company)}
                      >
                        <td className="p-4 text-center">
                          <span className={`inline-flex items-center justify-center w-7 h-7 text-xs font-bold rounded-lg border ${rankStyle}`}>
                            {company.sector_rank}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-slate-100 group-hover:text-blue-400 transition-colors">
                            {company.name}
                          </div>
                          <div className="text-xs font-mono text-slate-500 uppercase mt-0.5 tracking-wider">
                            {company.ticker_symbol}
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 text-slate-300 rounded-md text-[11px] font-semibold">
                            {company.sector}
                          </span>
                        </td>
                        
                        {/* Dynamic score chips */}
                        <td className="p-4">
                          <div className="flex flex-col items-center justify-center">
                            <div className="flex items-center gap-1 font-bold text-slate-100 text-sm">
                              <Award className="w-3.5 h-3.5 text-blue-500" />
                              {company.total_esg_score}
                            </div>
                            {/* Score progress bar */}
                            <div className="w-16 bg-slate-850 h-1 rounded-full overflow-hidden mt-1.5">
                              <div 
                                className="bg-blue-500 h-full rounded-full"
                                style={{ width: `${company.total_esg_score}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="flex flex-col items-center justify-center">
                            <div className="flex items-center gap-1 text-green-400 font-semibold text-xs bg-green-950/20 border border-green-500/10 px-2 py-0.5 rounded">
                              <Leaf className="w-3 h-3" />
                              {company.environment_score}
                            </div>
                            <div className="w-16 bg-slate-850 h-1 rounded-full overflow-hidden mt-1.5">
                              <div 
                                className="bg-green-500 h-full rounded-full"
                                style={{ width: `${(company.environment_score / 40) * 100}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="p-4 text-center">
                          <div className="flex flex-col items-center justify-center">
                            <div className="flex items-center gap-1 text-indigo-400 font-semibold text-xs bg-indigo-950/20 border border-indigo-500/10 px-2 py-0.5 rounded">
                              <Shield className="w-3 h-3" />
                              {company.governance_score}
                            </div>
                            <div className="w-16 bg-slate-850 h-1 rounded-full overflow-hidden mt-1.5">
                              <div 
                                className="bg-indigo-500 h-full rounded-full"
                                style={{ width: `${(company.governance_score / 60) * 100}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="p-4 text-center" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => setSelectedCompany(company)}
                            className="px-3 py-1 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-semibold rounded transition"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <div className="bg-slate-900/30 border-t border-slate-900 p-3 px-4 flex items-center justify-between text-xs text-slate-500">
            <div>
              Showing <span className="font-semibold text-slate-300">{filteredData.length}</span> of{' '}
              <span className="font-semibold text-slate-300">{leaderboard.length}</span> index entries
            </div>
            <div>
              NSE India • SEC Rank Index Methodology v1.1
            </div>
          </div>
        </section>
      </main>

      {/* Detail Overlay Modal */}
      {selectedCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm transition-all duration-300">
          
          {/* Modal Container */}
          <div 
            className="bg-slate-900 border border-slate-850 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl relative animate-in fade-in zoom-in duration-200"
            onClick={e => e.stopPropagation()}
          >
            
            {/* Modal Header */}
            <div className="bg-slate-950 p-6 border-b border-slate-850 flex items-start justify-between">
              <div>
                <span className="px-2.5 py-0.5 bg-blue-900/20 text-blue-400 border border-blue-500/20 rounded-md text-[10px] uppercase font-bold tracking-widest font-mono">
                  Rank #{selectedCompany.sector_rank} in {selectedCompany.sector}
                </span>
                <h2 className="text-2xl font-black text-white mt-2 flex items-center gap-2">
                  {selectedCompany.name}
                  <span className="text-xs font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    {selectedCompany.ticker_symbol}
                  </span>
                </h2>
              </div>
              <button 
                onClick={() => setSelectedCompany(null)}
                className="p-1.5 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white rounded-lg border border-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              
              {/* Score Breakdown Cards */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-blue-500" />
                  Score Matrices
                </h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col items-center">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total ESG</span>
                    <span className="text-2xl font-black text-blue-400 mt-2">{selectedCompany.total_esg_score}</span>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-3">
                      <div className="bg-blue-500 h-full" style={{ width: `${selectedCompany.total_esg_score}%` }} />
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col items-center">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Env Score</span>
                    <span className="text-2xl font-black text-green-400 mt-2">{selectedCompany.environment_score}</span>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-3">
                      <div className="bg-green-500 h-full" style={{ width: `${(selectedCompany.environment_score / 40) * 100}%` }} />
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col items-center">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Gov Score</span>
                    <span className="text-2xl font-black text-indigo-400 mt-2">{selectedCompany.governance_score}</span>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-3">
                      <div className="bg-indigo-500 h-full" style={{ width: `${(selectedCompany.governance_score / 60) * 100}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* LLM Extracted Insights */}
              <div className="bg-blue-950/20 border border-blue-900/20 p-5 rounded-xl">
                <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  AI-Extracted Insight
                </h4>
                <p className="text-sm text-slate-300 leading-relaxed font-medium">
                  {selectedCompany.llm_extracted_insight || "Analyst intelligence metrics pipeline are compiling automated insights for this security profile."}
                </p>
              </div>

              {/* Company Profile Description */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-slate-400" />
                  Corporate Profile & Summary
                </h4>
                <p className="text-sm text-slate-400 leading-relaxed max-h-48 overflow-y-auto pr-2 bg-slate-950/20 p-3 rounded-lg border border-slate-850">
                  {selectedCompany.long_summary || "No description data profile currently scraped for this symbol from Yahoo Finance assetProfile."}
                </p>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="bg-slate-950 p-4 px-6 border-t border-slate-850 flex justify-end gap-3">
              <button 
                onClick={() => setSelectedCompany(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white rounded-lg border border-slate-800 text-sm font-semibold transition"
              >
                Close Profile
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  )
}
