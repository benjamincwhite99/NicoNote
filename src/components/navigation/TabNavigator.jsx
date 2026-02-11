import React, { useRef, useState, useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Feed from '@/pages/Feed';
import LogEntry from '@/pages/LogEntry';
import Friends from '@/pages/Friends';
import Profile from '@/pages/Profile';
import Statistics from '@/pages/Statistics';
import BottomNav from '@/components/BottomNav';

const TAB_PAGES = ['Feed', 'LogEntry', 'Friends', 'Profile'];

export default function TabNavigator() {
  const location = useLocation();
  const [direction, setDirection] = useState(0);
  const [cachedPages, setCachedPages] = useState({});
  const previousPath = useRef(location.pathname);
  const scrollPositions = useRef({});

  useEffect(() => {
    const currentPage = location.pathname.substring(1) || 'Feed';
    const prevPage = previousPath.current.substring(1) || 'Feed';
    
    // Save scroll position for previous page
    if (TAB_PAGES.includes(prevPage)) {
      scrollPositions.current[prevPage] = window.scrollY;
    }
    
    const currentIndex = TAB_PAGES.indexOf(currentPage);
    const prevIndex = TAB_PAGES.indexOf(prevPage);
    
    if (currentIndex !== -1 && prevIndex !== -1) {
      setDirection(currentIndex > prevIndex ? 1 : -1);
    } else {
      setDirection(1);
    }
    
    previousPath.current = location.pathname;

    // Restore scroll position after a short delay to allow render
    if (TAB_PAGES.includes(currentPage)) {
      setTimeout(() => {
        const savedPosition = scrollPositions.current[currentPage] || 0;
        window.scrollTo(0, savedPosition);
      }, 0);
    }
  }, [location.pathname]);

  useEffect(() => {
    // Pre-cache all tab pages on mount
    setCachedPages({
      Feed: <Feed />,
      LogEntry: <LogEntry />,
      Friends: <Friends />,
      Profile: <Profile />
    });
  }, []);

  const currentPage = location.pathname.substring(1) || 'Feed';
  const isTabPage = TAB_PAGES.includes(currentPage);

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction) => ({
      x: direction > 0 ? '-30%' : '30%',
      opacity: 0,
    }),
  };

  return (
    <>
      <div className="relative">
        {/* Cached tab pages - keep mounted but hidden */}
        {Object.keys(cachedPages).map((pageName) => (
          <div
            key={pageName}
            style={{
              display: currentPage === pageName ? 'block' : 'none',
              position: currentPage === pageName ? 'relative' : 'absolute',
              width: '100%',
              top: 0,
              left: 0
            }}
          >
            {cachedPages[pageName]}
          </div>
        ))}

        {/* Non-tab pages with animations */}
        {!isTabPage && (
          <AnimatePresence mode="wait" custom={direction}>
            <Routes location={location} key={location.pathname}>
              <Route
                path="/Statistics"
                element={
                  <motion.div
                    initial={{ x: '100%', opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: '100%', opacity: 0 }}
                    transition={{ type: 'tween', duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
                  >
                    <Statistics />
                  </motion.div>
                }
              />
            </Routes>
          </AnimatePresence>
        )}
      </div>

      {/* Redirect handling */}
      {location.pathname === '/' && <Navigate to="/Feed" replace />}

      {isTabPage && <BottomNav currentPage={currentPage} />}
    </>
  );
}