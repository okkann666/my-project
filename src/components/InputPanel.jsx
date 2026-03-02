import { useState } from 'react'

function NumberInput({ label, value, onChange, min = 0, step = 1, prefix = '¥', suffix = '' }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none">
            {prefix}
          </span>
        )}
        <input
          type="number"
          min={min}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`input-field ${prefix ? 'pl-7' : ''} ${suffix ? 'pr-7' : ''}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
    </div>
  )
}

export default function InputPanel({ params, onParamsChange, projects, onProjectsChange }) {
  const [newProject, setNewProject] = useState({ name: '', investment: 0, benefit: 0 })

  const update = (key, value) => onParamsChange({ ...params, [key]: value })

  const addProject = () => {
    if (!newProject.name.trim()) return
    onProjectsChange([...projects, { ...newProject }])
    setNewProject({ name: '', investment: 0, benefit: 0 })
  }

  const removeProject = (idx) => {
    onProjectsChange(projects.filter((_, i) => i !== idx))
  }

  return (
    <div className="space-y-5">
      {/* 損益分岐 設定 */}
      <div className="card">
        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <span>⚖️</span> 損益分岐点パラメータ
        </h3>
        <div className="space-y-3">
          <NumberInput
            label="固定費（月）"
            value={params.fixedCost}
            onChange={(v) => update('fixedCost', v)}
          />
          <NumberInput
            label="変動費（1個あたり）"
            value={params.variableCostPerUnit}
            onChange={(v) => update('variableCostPerUnit', v)}
            suffix="/個"
          />
          <NumberInput
            label="販売単価"
            value={params.pricePerUnit}
            onChange={(v) => update('pricePerUnit', v)}
            suffix="/個"
          />
          <NumberInput
            label="実際の販売数"
            value={params.actualUnits}
            onChange={(v) => update('actualUnits', v)}
            prefix=""
            suffix="個"
          />
          <NumberInput
            label="グラフ上限販売数"
            value={params.maxUnits}
            onChange={(v) => update('maxUnits', v)}
            min={1}
            prefix=""
            suffix="個"
          />
        </div>
      </div>

      {/* ROI プロジェクト */}
      <div className="card">
        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <span>🎯</span> ROIプロジェクト管理
        </h3>

        {/* 既存プロジェクト */}
        <div className="space-y-2 mb-4">
          {projects.map((p, i) => {
            const roi = p.investment > 0 ? ((p.benefit - p.investment) / p.investment) * 100 : 0
            return (
              <div
                key={i}
                className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2 text-xs"
              >
                <span className="font-medium text-gray-700 truncate max-w-[100px]">{p.name}</span>
                <span className={`font-bold ${roi >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {roi > 0 ? '+' : ''}{roi.toFixed(0)}%
                </span>
                <button
                  onClick={() => removeProject(i)}
                  className="text-gray-300 hover:text-red-400 transition ml-2"
                  title="削除"
                >
                  ✕
                </button>
              </div>
            )
          })}
          {projects.length === 0 && (
            <p className="text-xs text-gray-400 text-center py-2">プロジェクトを追加してください</p>
          )}
        </div>

        {/* 追加フォーム */}
        <div className="border-t border-gray-100 pt-4 space-y-2">
          <div>
            <label className="label">プロジェクト名</label>
            <input
              type="text"
              placeholder="例: 新規マーケティング施策"
              value={newProject.name}
              onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
              className="input-field"
            />
          </div>
          <NumberInput
            label="投資額"
            value={newProject.investment}
            onChange={(v) => setNewProject({ ...newProject, investment: v })}
          />
          <NumberInput
            label="期待便益"
            value={newProject.benefit}
            onChange={(v) => setNewProject({ ...newProject, benefit: v })}
          />
          <button onClick={addProject} className="btn-primary w-full mt-2">
            + プロジェクト追加
          </button>
        </div>
      </div>
    </div>
  )
}
