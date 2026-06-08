import { ReactNode, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Activity, LogOut } from 'lucide-react';

interface NavItem {
  icon: ReactNode;
  label: string;
  to: string;
}

interface MobileSidebarProps {
  items: NavItem[];
  onLogout: () => void;
}

export default function MobileSidebar({ items, onLogout }: MobileSidebarProps) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <>
      <div className="fixed top-0 left-0 right-0 h-14 bg-[#080c18] border-b border-white/5 flex items-center px-4 z-40 md:hidden">
        <button onClick={() => setOpen(true)} className="text-white/60 hover:text-white p-1">
          <Menu size={22} />
        </button>
        <div className="flex items-center gap-2 ml-3">
          <Activity size={18} className="text-[#00d4aa]" />
          <span className="text-white font-bold text-sm">МедКабинет Pro</span>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-[#080c18] border-r border-white/5 flex flex-col">
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
              <div className="flex items-center gap-2">
                <Activity size={20} className="text-[#00d4aa]" />
                <span className="text-white font-bold text-sm">МедКабинет Pro</span>
              </div>
              <button onClick={() => setOpen(false)} className="text-white/40 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
              {items.map(item => {
                const active = location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to));
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium
                      ${active ? 'bg-[#00d4aa]/15 text-[#00d4aa] border border-[#00d4aa]/20' : 'text-white/50 hover:text-white hover:bg-white/5'}`}
                  >
                    <span className={active ? 'text-[#00d4aa]' : 'text-white/40'}>{item.icon}</span>
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="px-3 pb-6">
              <button
                onClick={() => { onLogout(); setOpen(false); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
              >
                <LogOut size={18} />
                Выйти
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
