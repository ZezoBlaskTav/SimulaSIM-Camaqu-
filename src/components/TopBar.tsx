import { Printer } from 'lucide-react';

export type ActiveTab = 'simulador' | 'infracoes' | 'registro' | 'auditoria' | 'acervo';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onExportReport: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveTab; label: string }> = [
  { id: 'simulador', label: 'Simulador' },
  { id: 'infracoes', label: 'Matriz Penal' },
  { id: 'registro', label: 'Registro e Carimbos' },
  { id: 'auditoria', label: 'Auditoria da Minuta' },
  { id: 'acervo', label: 'Acervo Normativo' },
];

export function TopBar({ activeTab, onSelectTab, onExportReport }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-stone-200">
      <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectTab('simulador')}
          className="font-serif text-xl font-bold tracking-tight text-[#14171A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A2F]"
        >
          SimulaSIM Camaquã
        </button>

        <nav className="hidden md:flex items-center gap-6" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A2F] ${
                  isActive
                    ? 'border-[#1E3A2F] text-[#14171A]'
                    : 'border-transparent text-stone-600 hover:text-[#14171A] hover:border-stone-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onExportReport}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A2F] rounded-md hover:bg-[#162C23] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A2F]"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Exportar Relatório</span>
          </button>
        </div>
      </div>

      <nav
        className="md:hidden border-t border-stone-100 px-4 py-2 flex items-center gap-4 overflow-x-auto"
        aria-label="Navegação móvel"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`py-1 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 ${
                isActive
                  ? 'border-[#1E3A2F] text-[#14171A]'
                  : 'border-transparent text-stone-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
