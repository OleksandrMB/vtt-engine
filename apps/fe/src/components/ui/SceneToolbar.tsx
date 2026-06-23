import { useState } from "react"
import {
  Search,
  Lock,
  ArrowDownUp,
  Grid,
  List,
  ChevronDown,
} from "lucide-react"

export type ViewMode = "grid" | "list"
export type SortOption = "last_played" | "newest" | "alphabetical"

interface SceneToolbarProps {
  // Handlers for future functionality
  onSearch?: (query: string) => void
  onFilterCampaign?: (campaignId: string | null) => void
  onSort?: (sort: SortOption) => void
  onViewChange?: (view: ViewMode) => void
}

export const SceneToolbar = ({
  onSearch,
  onFilterCampaign,
  onSort,
  onViewChange,
}: SceneToolbarProps) => {
  // Internal state for visual feedback before wiring up parent props
  const [searchQuery, setSearchQuery] = useState("")
  const [viewMode, setViewMode] = useState<ViewMode>("grid")

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
    onSearch?.(e.target.value)
  }

  const handleViewToggle = (mode: ViewMode) => {
    setViewMode(mode)
    onViewChange?.(mode)
  }

  return (
    <div className="flex w-full flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-2 shadow-2xl backdrop-blur-xl md:flex-row md:items-center md:justify-between">
      {/* Search Input */}
      <div className="relative flex flex-1 items-center md:max-w-md">
        <Search className="absolute left-4 size-[18px] text-white/40" />
        <input
          type="text"
          placeholder="Search campaigns..."
          value={searchQuery}
          onChange={handleSearch}
          className="w-full rounded-xl bg-transparent py-2.5 pr-4 pl-11 text-[15px] text-white transition-colors placeholder:text-white/40 focus:bg-white/[0.03] focus:outline-none"
        />
      </div>

      {/* Filters & Toggles */}
      <div className="flex flex-wrap items-center gap-2 md:flex-nowrap">
        {/* Campaign Filter Dropdown */}
        <button
          className="flex flex-1 items-center justify-between gap-3 rounded-xl border border-white/[0.05] bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white/80 transition-all hover:bg-white/[0.08] hover:text-white md:flex-none"
          onClick={() => console.log("Open campaign dropdown")}
        >
          <div className="flex items-center gap-2">
            <Lock className="size-4 text-white/50" />
            <span>All Campaigns</span>
          </div>
          <ChevronDown className="size-4 text-white/40" />
        </button>

        {/* Sort Dropdown */}
        <button
          className="flex flex-1 items-center justify-between gap-3 rounded-xl border border-white/[0.05] bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white/80 transition-all hover:bg-white/[0.08] hover:text-white md:flex-none"
          onClick={() => console.log("Open sort dropdown")}
        >
          <div className="flex items-center gap-2">
            <ArrowDownUp className="size-4 text-white/50" />
            <span>Sort: Last Played</span>
          </div>
          <ChevronDown className="size-4 text-white/40" />
        </button>

        {/* Vertical Divider */}
        <div className="mx-1 hidden h-8 w-px bg-white/10 md:block" />

        {/* View Toggles */}
        <div className="flex items-center gap-1 rounded-xl border border-white/[0.05] bg-white/[0.02] p-1">
          <button
            onClick={() => handleViewToggle("grid")}
            className={`rounded-lg p-2 transition-all ${
              viewMode === "grid"
                ? "bg-violet-600 text-white shadow-md"
                : "text-white/40 hover:bg-white/5 hover:text-white/80"
            }`}
            aria-label="Grid view"
          >
            <Grid className="size-[18px]" />
          </button>
          <button
            onClick={() => handleViewToggle("list")}
            className={`rounded-lg p-2 transition-all ${
              viewMode === "list"
                ? "bg-violet-600 text-white shadow-md"
                : "text-white/40 hover:bg-white/5 hover:text-white/80"
            }`}
            aria-label="List view"
          >
            <List className="size-[18px]" />
          </button>
        </div>
      </div>
    </div>
  )
}
