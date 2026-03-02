import { useState } from 'react'
import KPICards from './components/KPICards'
import BreakEvenChart from './components/BreakEvenChart'
import CostEffectivenessChart from './components/CostEffectivenessChart'
import ProfitTrendChart from './components/ProfitTrendChart'
import InputPanel from './components/InputPanel'

const DEFAULT_PARAMS = {
  fixedCost: 500_000,
  variableCostPerUnit: 3_000,
  pricePerUnit: 8_000,
  actualUnits: 120,
  maxUnits: 300,
}

const DEFAULT_PROJECTS = [
  { name: 'Web広告', investment: 300_000, benefit: 750_000 },
  { name: 'SNSマーケ', investment: 150_000, benefit: 280_000 },
  { name: '展示会出展', investment: 500_000, benefit: 400_000 },
]

export default function App() {
  const [params, setParams] = useState(DEFAULT_PARAMS)
  const [projects, setProjects] = useState(DEFAULT_PROJECTS)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">📊</span>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-none">
                事業モニタリングダッシュボード
              </h1>
              <p className="text-xs text-gray-400 mt-0.5">費用対効果・損益分岐 可視化ツール</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            className="text-xs text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg px-3 py-1.5 transition"
          >
            {sidebarOpen ? '← パネルを閉じる' : 'パネルを開く →'}
          </button>
        </div>
      </header>

      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6 flex gap-6">
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="w-72 flex-shrink-0">
            <InputPanel
              params={params}
              onParamsChange={setParams}
              projects={projects}
              onProjectsChange={setProjects}
            />
          </aside>
        )}

        {/* Main */}
        <main className="flex-1 min-w-0 space-y-5">
          <KPICards params={params} projects={projects} />

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <BreakEvenChart params={params} />
            <ProfitTrendChart params={params} />
          </div>

          <CostEffectivenessChart projects={projects} />
        </main>
      </div>

      <footer className="text-center text-xs text-gray-300 py-6">
        事業モニタリングダッシュボード — 費用対効果・損益分岐可視化
      </footer>
    </div>
  )
}
