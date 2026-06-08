import { motion } from 'framer-motion';

/**
 * Header component — Clean single-row workbench navigation
 */
function Header({ activeTab, onTabChange, theme, onToggleTheme, onLogoClick }) {
  const tabs = [
    { id: 'visualize', label: 'Graph Visualizer' },
    { id: 'compare', label: 'Algorithm Visualizer' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white/90 backdrop-blur-md">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5 h-12 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-2.5 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 rounded-md px-1 -ml-1 py-0.5"
          title={onLogoClick ? 'Back to overview' : 'Graphy'}
        >
          <div className="w-7 h-7 rounded-md bg-neutral-900 flex items-center justify-center shrink-0">
            <svg
              className="w-4 h-4 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="6" cy="6" r="2.5" />
              <circle cx="18" cy="7" r="2.5" />
              <circle cx="11" cy="18" r="2.5" />
              <path d="M8.3 6.5l7.2.4M7.2 8.2l2.8 7.5M16.5 9l-4 7" />
            </svg>
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-neutral-900">
            Graphy
          </span>
        </button>

        {/* Primary View Switcher */}
        <nav
          aria-label="Workspace views"
          className="flex items-center gap-0.5 bg-neutral-100 p-0.5 rounded-lg border border-neutral-200/70"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative px-3.5 py-1 text-[13px] font-medium rounded-md transition-colors duration-150 ${
                  isActive
                    ? 'text-neutral-900'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-white rounded-[6px] shadow-sm border border-neutral-200/50"
                    transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-8 h-8 rounded-lg border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 transition-colors text-neutral-600 flex items-center justify-center"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v1.5m0 15V21m8.485-9H19m-14 0H3.515m14.142-5.657l-1.06 1.06M7.404 16.596l-1.06 1.06m11.313 0l-1.06-1.06M7.404 7.404l-1.06-1.06M15.5 12a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0z"
                />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
