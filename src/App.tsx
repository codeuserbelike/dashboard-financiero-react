import { useEffect, useMemo, useState } from 'react';
import { MONTHLY_CHANNEL_DATA, RISK_ALERTS } from './data/financialData';
import type { ChannelFilter, DashboardTab, PeriodFilter } from './types/analytics';
import { filterMonthlyRecords } from './utils/metrics';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { OverviewTab } from './components/OverviewTab';
import { ChannelsSlaTab } from './components/ChannelsSlaTab';
import { AlertsRiskTab } from './components/AlertsRiskTab';

export function App() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [selectedChannel, setSelectedChannel] = useState<ChannelFilter>('Todos');
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodFilter>('Año Completo');
  const [isDark, setIsDark] = useState<boolean>(true);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const filteredRecords = useMemo(
    () => filterMonthlyRecords(MONTHLY_CHANNEL_DATA, selectedPeriod, selectedChannel),
    [selectedPeriod, selectedChannel]
  );

  const openAlertsCount = useMemo(
    () => RISK_ALERTS.filter((a) => a.status !== 'Mitigada').length,
    []
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        openAlertsCount={openAlertsCount}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <FilterBar
          selectedChannel={selectedChannel}
          onChannelChange={setSelectedChannel}
          selectedPeriod={selectedPeriod}
          onPeriodChange={setSelectedPeriod}
        />

        {activeTab === 'overview' && (
          <OverviewTab records={filteredRecords} isDark={isDark} />
        )}

        {activeTab === 'channels' && (
          <ChannelsSlaTab records={filteredRecords} isDark={isDark} />
        )}

        {activeTab === 'alerts' && (
          <AlertsRiskTab
            alerts={RISK_ALERTS}
            selectedChannel={selectedChannel}
            isDark={isDark}
          />
        )}
      </main>

      <footer className="mt-10 border-t border-slate-200 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Banco Caribe Digital · Dashboard de portafolio con datos 100% sintéticos · React + TypeScript + Recharts
      </footer>
    </div>
  );
}

export default App;
