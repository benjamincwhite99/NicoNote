import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Home, PlusCircle, Users, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function BottomNav({ currentPage }) {
  const navigate = useNavigate();

  const navItems = [
    { name: 'Feed', icon: Home, page: 'Feed' },
    { name: 'Log', icon: PlusCircle, page: 'LogEntry' },
    { name: 'Friends', icon: Users, page: 'Friends' },
    { name: 'Profile', icon: User, page: 'Profile' },
  ];

  const handleNavClick = (e, page) => {
    if (currentPage === page) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-zinc-900/95 backdrop-blur-lg border-t border-zinc-800 safe-area-pb z-50">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = currentPage === item.page;
          return (
            <Link
              key={item.page}
              to={createPageUrl(item.page)}
              onClick={(e) => handleNavClick(e, item.page)}
              className={cn(
                "flex flex-col items-center justify-center w-16 h-full transition-all duration-200 select-none",
                isActive ? "text-emerald-400" : "text-zinc-500 hover:text-zinc-300"
              )}
            >
              <item.icon className={cn("w-6 h-6", isActive && "scale-110")} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] mt-1 font-medium select-none">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}