import { useState } from "react"
import { Search, ArrowDownUp, Grid, List, ChevronDown, X } from "lucide-react"

export type ViewMode = "grid" | "list"
export type SortOption = "last_played" | "newest" | "alphabetical"

interface SceneToolbarProps {
  onSearch?: (query: string) => void
  onFilterCampaign?: (campaignId: string | null) => void
  onSort?: (sort: SortOption) => void
  onViewChange?: (view: ViewMode) => void
}

export const SceneToolbar = ({
  onSearch,
  onSort,
  onViewChange,
}: SceneToolbarProps) => {
  const [searchQuery, setSearchQuery] = useState("")
  const [searchOpen, setSearchOpen] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>("grid")

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
    onSearch?.(e.target.value)
  }

  const handleSearchClose = () => {
    setSearchQuery("")
    onSearch?.("")
    setSearchOpen(false)
  }

  const handleViewToggle = (mode: ViewMode) => {
    setViewMode(mode)
    onViewChange?.(mode)
  }

  return (
    <div className="flex w-full items-center gap-2 rounded-2xl border border-white/10 bg-white/3 p-2 shadow-2xl backdrop-blur-xl md:p-3">
      {/* Search — expands on mobile, always visible on desktop */}
      <div
        className={`relative transition-all duration-200 md:max-w-md md:flex-1 ${searchOpen ? "flex-1" : "shrink-0"}`}
      >
        {/* Mobile: icon-only trigger */}
        {!searchOpen && (
          <button
            onClick={() => setSearchOpen(true)}
            className="flex size-9 items-center justify-center rounded-xl text-white/50 transition-all hover:bg-white/6 hover:text-white/80 md:hidden"
          >
            <Search className="size-4.5" />
          </button>
        )}

        {/* Expanded input — always shown on md+, toggled on mobile */}
        <div
          className={`${searchOpen ? "flex" : "hidden md:flex"} items-center`}
        >
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            placeholder="Search scenes..."
            value={searchQuery}
            onChange={handleSearch}
            autoFocus={searchOpen}
            className="w-full rounded-xl bg-white/5 py-2 pr-8 pl-9 text-sm text-white placeholder:text-white/30 focus:bg-white/8 focus:outline-none md:bg-transparent md:py-3 md:text-[15px]"
          />
          {/* Close — mobile only */}
          <button
            onClick={handleSearchClose}
            className="absolute top-1/2 right-2 -translate-y-1/2 text-white/40 hover:text-white/80 md:hidden"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Right controls — hidden when search is open on mobile */}
      <div
        className={`ml-auto flex items-center gap-1.5 ${searchOpen ? "hidden md:flex" : "flex"}`}
      >
        {/* Sort — icon-only on mobile, labeled on desktop */}
        <button
          className="flex items-center gap-2 rounded-xl border border-white/5 bg-white/4 p-2 text-sm font-medium text-white/80 transition-all hover:bg-white/8 hover:text-white md:px-4 md:py-2.5"
          onClick={() => console.log("Open sort dropdown")}
        >
          <ArrowDownUp className="size-4 text-white/50" />
          <span className="hidden md:inline">Sort</span>
          <ChevronDown className="hidden size-4 text-white/40 md:block" />
        </button>

        {/* Divider */}
        <div className="h-6 w-px bg-white/10" />

        {/* View toggle */}
        <div className="flex items-center gap-0.5 rounded-xl border border-white/5 bg-white/2 p-1">
          <button
            onClick={() => handleViewToggle("grid")}
            className={`rounded-lg p-1.5 transition-all md:p-2 ${
              viewMode === "grid"
                ? "bg-violet-600 text-white shadow-md"
                : "text-white/40 hover:bg-white/5 hover:text-white/80"
            }`}
          >
            <Grid className="size-4 md:size-4.5" />
          </button>
          <button
            onClick={() => handleViewToggle("list")}
            className={`rounded-lg p-1.5 transition-all md:p-2 ${
              viewMode === "list"
                ? "bg-violet-600 text-white shadow-md"
                : "text-white/40 hover:bg-white/5 hover:text-white/80"
            }`}
          >
            <List className="size-4 md:size-4.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
