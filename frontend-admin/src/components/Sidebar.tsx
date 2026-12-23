import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Folders, Mail } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const menuItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: <LayoutDashboard size={20} />,
    },
    {
      name: 'Projects',
      path: '/projects',
      icon: <Folders size={20} />,
    },
    {
      name: 'Messages',
      path: '/messages',
      icon: <Mail size={20} />,
    },
  ];

  return (
    <aside className="fixed left-0 bottom-0 z-40 w-full lg:top-0 lg:h-screen lg:w-64 bg-bg-deep border-t lg:border-r lg:border-t-0 border-accent-red/20 lg:pt-20">
      <nav className="flex justify-around lg:flex-col gap-1 p-2 lg:p-4">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col lg:flex-row items-center gap-1 lg:gap-3 px-2 lg:px-4 py-2 lg:py-3 text-xs lg:text-base rounded-lg transition-all ${
                isActive
                  ? 'bg-accent-red/20 text-accent-red'
                  : 'text-text-light hover:bg-bg-mid'
              }`
            }
          >
            {item.icon}
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
