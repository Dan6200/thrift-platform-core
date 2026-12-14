import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  BarChart3,
  ShoppingCart,
  Users,
  Package,
  TrendingUp,
  Store,
  Settings,
} from 'lucide-react'

interface AnalyticsNavProps {
  activeSection: string
  onSectionChange: (section: string) => void
}

const navigationItems = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'sales', label: 'Sales', icon: TrendingUp },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'products', label: 'Products', icon: Package },
]

export function AnalyticsNav({
  activeSection,
  onSectionChange,
}: AnalyticsNavProps) {
  return (
    <>
      <label className="flex items-center gap-3 border-b border-border bg-card px-4 py-2 text-sm font-bold lg:hidden">
        Analytics
        <select
          className="min-h-11 min-w-0 flex-1 rounded-md border border-input bg-background px-3"
          value={activeSection}
          onChange={(event) => onSectionChange(event.target.value)}
        >
          {navigationItems.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <div className="hidden w-64 shrink-0 border-r border-border bg-card lg:block">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b">
            <div className="flex items-center space-x-2">
              <Store className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">E-Commerce Analytics</h1>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Store Analytics
            </p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4">
            <div className="space-y-2">
              {navigationItems.map((item) => {
                const Icon = item.icon
                const isActive = activeSection === item.id

                return (
                  <Button
                    key={item.id}
                    variant={isActive ? 'default' : 'ghost'}
                    className={cn(
                      'w-full justify-start h-10',
                      isActive && 'bg-primary text-primary-foreground',
                    )}
                    onClick={() => {
                      onSectionChange(item.id)
                    }}
                  >
                    <Icon className="h-4 w-4 mr-2" />
                    {item.label}
                    {item.id === 'orders' && (
                      <Badge variant="secondary" className="ml-auto">
                        5
                      </Badge>
                    )}
                  </Button>
                )
              })}
            </div>
          </nav>

          {/* Footer */}
          <div className="p-4 border-t">
            <Button variant="ghost" className="w-full justify-start">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
