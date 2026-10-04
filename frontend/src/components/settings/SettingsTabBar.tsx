import type { ElementType } from 'react'
import { settingsTabClass } from './settingsTheme'

export interface SettingsTab<T extends string> {
  id: T
  label: string
  icon: ElementType
}

interface SettingsTabBarProps<T extends string> {
  tabs: SettingsTab<T>[]
  activeTab: T
  onChange: (tab: T) => void
}

/**
 * Horizontal settings navigation (Profile / Security / Account).
 *
 * Generic over the tab id so a settings screen declares which tabs it offers -
 * a student screen simply passes fewer tabs than a teacher screen.
 */
export default function SettingsTabBar<T extends string>({
  tabs,
  activeTab,
  onChange,
}: SettingsTabBarProps<T>) {
  return (
    <div className="mt-6 border-b border-white/10 overflow-x-auto">
      <div className="flex items-center gap-1 min-w-max">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={settingsTabClass(isActive)}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}