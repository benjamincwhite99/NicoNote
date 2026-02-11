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
  const previousPath = useRef(location.pathname);

  useEffect(() => {
    const currentPage = location.pathname.substring(1) || 'Feed';
    const prevPage = previousPath.current.substring(1) || 'Feed';
    
    const currentIndex = TAB_PAGES.indexOf(currentPage);
    const prevIndex = TAB_PAGES.indexOf(prevPage);
    
    if (currentIndex !== -1 && prevIndex !== -1) {
      setDirection(currentIndex > prevIndex ? 1 : -1);
    } else {
      setDirection(1);
    }
    
    previousPath.current = location.pathname;
  }, [location.pathname]);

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
      <AnimatePresence mode="wait" custom={direction}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Navigate to="/Feed" replace />} />
          <Route
            path="/Feed"
            element={
              <motion.div
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: 'tween', duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              >
                <Feed />
              </motion.div>
            }
          />
          <Route
            path="/LogEntry"
            element={
              <motion.div
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: 'tween', duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              >
                <LogEntry />
              </motion.div>
            }
          />
          <Route
            path="/Friends"
            element={
              <motion.div
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: 'tween', duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              >
                <Friends />
              </motion.div>
            }
          />
          <Route
            path="/Profile"
            element={
              <motion.div
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: 'tween', duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              >
                <Profile />
              </motion.div>
            }
          />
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
      {isTabPage && <BottomNav currentPage={currentPage} />}
    </>
  );
}