import React, { useState } from 'react';
import { fetchTopLpers } from './lib/api';
import { shortAddr } from './lib/utils';
import PoolPanel from './components/PoolPanel';
import DrillPanel from './components/DrillPanel';
import Compounder from './components/Compounder';
import WalletTracker from './components/WalletTracker';
import { useLocalStorage } from './hooks/useLocalStorage';
import './App.css';

const DEMO_POOL = '2DeF1QHAQMpNXCGjcsm2pWw1V4KknGtwd2wEh2fTriKC';
const DEMO_LPERS = [
  { owner: '7KHx2Uc5qsqz652eXbu8', total_pnl_native: 28.2, win_rate: 0.82, avg_age_hour: 14.2, total_lp: 22, roi: 0.18, apr: 67 },
  { owner: 'BmZ3Pf9rXQkLwN7aHsY1', total_pnl_native: 18.1, win_rate: 0.76, avg_age_hour: 8.7,  total_lp: 34, roi: 0.14, apr: 51 },
  { owner: 'DqVn4Kt2mEoRsPcIxF6j', total_pnl_native: 16.0, win_rate: 0.71, avg_age_hour: 22.1, total_lp: 11, roi: 0.21, apr: 77 },
  { owner: 'HsL8Wr0cAjGxZyMqBt9e', total_pnl_native: 11.6, win_rate: 0.68, avg_age_hour: 5.3,  total_lp: 58, roi: 0.09, apr: 33 },
  { owner: 'FnU1Dy7bSkThJpOvCw3r', total_pnl_native: 9.5,  win_rate: 0.65, avg_age_hour: 11.8, total_lp: 19, roi: 0.13, apr: 47 },
  { owner: 'KaR5Xe2vNlQzIdPuMg4f', total_pnl_native: 7.1,  win_rate: 0.61, avg_age_hour: 18.4, total_lp: 9,  roi: 0.16, apr: 58 },
];
const DEMO_HIST = [
  { pairName: 'SOL/USDC', strategyType: 'SpotImBalanced', pnlNative: 0.312, pnl: { percentNative: 18.2 }, ageHour: '14.3', collectedFeeNative: 0.041, closeAt: '2025-03-20T22:31:00Z', followInfo: null },
  { pairName: 'SOL/USDC', strategyType: 'SpotImBalanced', pnlNative: 0.387, pnl: { percentNative: 21.4 }, ageHour: '18.6', collectedFeeNative: 0.058, closeAt: '2025-03-18T03:36:00Z', followInfo: { sourceLabel: 'cromatoforo' } },
  { pairName: 'JUP/SOL',  strategyType: 'BidAskImBalanced', pnlNative: 0.198, pnl: { percentNative: 12.7 }, ageHour: '9.1', collectedFeeNative: 0.027, closeAt: '2025-03-19T23:05:00Z', followInfo: null },
  { pairName: 'BONK/SOL', strategyType: 'Spot', pnlNative: -0.044, pnl: { percentNative: -3.1 }, ageHour: '2.8', collectedFeeNative: 0.008, closeAt: '2025-03-18T13:50:00Z', followInfo: null },
  { pairName: 'SOL/USDC', strategyType: 'SpotImBalanced', pnlNative: 0.241, pnl: { percentNative: 15.3 }, ageHour: '13.9', collectedFeeNative: 0.036, closeAt: '2025-03-15T21:24:00Z', followInfo: null },
  { pairName: 'SOL/USDC', strategyType: 'BidAsk', pnlNative: 0.334, pnl: { percentNative: 19.8 }, ageHour: '22.1', collectedFeeNative: 0.052, closeAt: '2025-03-13T04:06:00Z', followInfo: null },
  { pairName: 'WIF/SOL',  strategyType: 'BidAsk', pnlNative: 0.121, pnl: { percentNative: 8.9 }, ageHour: '6.2', collectedFeeNative: 0.019, closeAt: '2025-03-16T22:12:00Z', followInfo: null },
  { pairName: 'JUP/SOL',  strategyType: 'BidAskImBalanced', pnlNative: 0.155, pnl: { percentNative: 10.1 }, ageHour: '7.8', collectedFeeNative: 0.022, closeAt: '2025-03-14T15:50:00Z', followInfo: { sourceLabel: 'cromatoforo' } },
];

const TABS = ['Intelligence', 'My Wallet', 'Compounder'];

export default function App() {
  const [apiKey, setApiKey] = useLocalStorage('lpi_api_key', process.env.REACT_APP_LPAGENT_API_KEY || '');
  const [poolInput, setPoolInput] = useLocalStorage('lpi_last_pool', '');
  const [lpers, setLpers] = useState([]);
  const [activePool, setActivePool] = useState('');
  const [selectedLper, setSelectedLper] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState({ dot: 'idle', text: 'Enter a pool address to begin' });
  const [isDemo, setIsDemo] = useState(false);
  const [tab, setTab] = useState('Intelligence');

  const setErr = (m) => setError(m);

  const analyze = async () => {
    if (!poolInput.trim()) { setErr('Enter a pool address.'); return; }
    if (!apiKey.trim()) { setErr('Enter your lpagent.io API key.'); return; }
    setErr('');
    setIsDemo(false);
    setSelectedLper(null);
    setStatus({ dot: 'load', text: 'Fetching top LPers…' });
    setLoading(true);
    try {
      const data = await fetchTopLpers(poolInput.trim(), apiKey.trim());
      setLpers(data);
      setActivePool(poolInput.trim());
      setStatus({ dot: 'live', text: `${data.length} top LPers — ${shortAddr(poolInput.trim())}` });
    } catch (e) {
      setErr(e.message);
      setStatus({ dot: 'idle', text: 'Error fetching data' });
    } finally {
      setLoading(false);
    }
  };

  const loadDemo = () => {
    setErr('');
    setIsDemo(true);
    setLpers(DEMO_LPERS);
    setActivePool(DEMO_POOL);
    setSelectedLper(null);
    setPoolInput(DEMO_POOL);
    setStatus({ dot: 'live', text: `Demo mode — ${DEMO_LPERS.length} LPers — click any row` });
  };

  const handleSelectLper = (lper) => {
    setSelectedLper(prev => prev?.owner === lper.owner ? null : lper);
  };

  return (
    <div className="app">
      <div className="topbar">
        <div className="brand">
          <div className="bdot" />
          <span className="bname">LP INTELLIGENCE</span>
        </div>
        <div className="global-inputs">
          <input
            type="text"
            placeholder="Pool address"
            value={poolInput}
            onChange={e => setPoolInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && analyze()}
            className="short"
          />
          <input
            type="password"
            placeholder="lpagent.io API key"
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            className="short"
          />
          <button className="b pri" onClick={analyze}>Analyze pool ↗</button>
          <button className="b" onClick={loadDemo}>Demo</button>
        </div>
      </div>

      <div className="sbar">
        <span className={`sdot ${status.dot}`} />
        <span>{status.text}</span>
      </div>

      {error && <div className="err">{error}</div>}

      <div className="tab-row">
        {TABS.map(t => (
          <button key={t} className={`tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {tab === 'Intelligence' && (
        <div className="twocol">
          <PoolPanel
            lpers={lpers}
            selectedWallet={selectedLper?.owner || null}
            onSelectWallet={handleSelectLper}
            loading={loading}
          />
          <DrillPanel
            lper={selectedLper}
            pool={activePool}
            apiKey={apiKey}
            isDemo={isDemo}
            demoData={isDemo ? DEMO_HIST : null}
          />
        </div>
      )}

      {tab === 'My Wallet' && <WalletTracker apiKey={apiKey} />}

      {tab === 'Compounder' && <Compounder />}
    </div>
  );
}
