
import React from 'react';

interface HeaderProps {
    onHistoryClick: () => void;
    onExportExcel: () => void;
    onExportPDF: () => void;
}

const Header: React.FC<HeaderProps> = ({ onHistoryClick, onExportExcel, onExportPDF }) => {
  return (
    <header className="bg-slate-900/90 backdrop-blur-md shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-pink-500 rounded-lg flex items-center justify-center shadow-lg transform rotate-3">
                <span className="font-bold text-white text-lg">RH</span>
            </div>
            <div>
                <h1 className="text-xl font-bold font-serif text-white tracking-wide leading-none">Gestão de Estoque</h1>
                <p className="text-xs text-gray-400 uppercase tracking-widest mt-1">Fardamentos</p>
            </div>
        </div>
        
        <div className="flex items-center gap-3">
             <div className="hidden md:flex items-center gap-2 mr-2 border-r border-slate-700 pr-4">
                 <span className="text-xs text-gray-500 uppercase font-bold mr-1">Exportar:</span>
                 <button 
                    onClick={onExportExcel}
                    className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded transition-colors"
                    title="Baixar Tabela Excel"
                 >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    XLSX
                 </button>
                 <button 
                    onClick={onExportPDF}
                    className="flex items-center gap-1 bg-red-600 hover:bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded transition-colors"
                    title="Baixar Relatório PDF"
                 >
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    PDF
                 </button>
             </div>

            <button 
                onClick={onHistoryClick}
                className="text-gray-300 hover:text-white transition-colors flex items-center gap-2 group border border-slate-700 rounded-full px-3 py-1.5 hover:bg-slate-800"
                title="Histórico de Transações"
            >
                <div className="rounded-full">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <span className="text-sm font-medium">Histórico</span>
            </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
