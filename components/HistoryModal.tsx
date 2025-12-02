
import React from 'react';
import type { Transaction } from '../types';
import { jsPDF } from "jspdf";
import autoTable from 'jspdf-autotable';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: Transaction[];
}

const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, history }) => {
  if (!isOpen) return null;

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'entrada': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'saida': return 'bg-red-100 text-red-800 border-red-200';
      case 'ajuste': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cadastro': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'remocao': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  // Ordenar do mais recente para o mais antigo
  const sortedHistory = [...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const exportHistoryPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    // --- CABEÇALHO DO DOCUMENTO ---
    
    // Título Principal Centralizado
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(30, 41, 59); // Slate 900
    doc.text("Histórico de Movimentações - RH", pageWidth / 2, 20, { align: "center" });

    // Subtítulo (Data)
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // Slate 500
    doc.text(`Relatório gerado em: ${new Date().toLocaleString('pt-BR')}`, pageWidth / 2, 28, { align: "center" });

    // Linha decorativa
    doc.setDrawColor(236, 72, 153); // Pink 500
    doc.setLineWidth(1);
    doc.line(20, 33, pageWidth - 20, 33);

    // Dados da Tabela
    const tableData = sortedHistory.map(item => [
        new Date(item.date).toLocaleString('pt-BR'),
        item.type.toUpperCase(),
        item.productName,
        item.description,
        item.observation || '-'
    ]);

    // --- CONFIGURAÇÃO DA TABELA ---
    autoTable(doc, {
        head: [['Data/Hora', 'Tipo', 'Produto', 'Descrição', 'Observação']],
        body: tableData,
        startY: 40,
        theme: 'grid', // Estilo com bordas para melhor organização
        
        // Estilos Gerais
        styles: { 
            fontSize: 9, 
            cellPadding: 4, 
            font: "helvetica",
            valign: 'middle',
            lineColor: [226, 232, 240], // Slate 200
            lineWidth: 0.1,
            textColor: [51, 65, 85] // Slate 700
        },
        
        // Estilo do Cabeçalho da Tabela
        headStyles: { 
            fillColor: [30, 41, 59], // Slate 900
            textColor: 255,
            fontStyle: 'bold',
            halign: 'center',
            minCellHeight: 12
        },
        
        // Linhas Alternadas
        alternateRowStyles: {
            fillColor: [248, 250, 252] // Slate 50
        },

        // Configuração Específica de Colunas
        columnStyles: {
            0: { cellWidth: 35, halign: 'center' }, // Data
            1: { cellWidth: 22, halign: 'center', fontStyle: 'bold' }, // Tipo
            2: { cellWidth: 40, halign: 'left' }, // Produto
            3: { cellWidth: 50, halign: 'left' }, // Descrição
            4: { cellWidth: 'auto', halign: 'left' } // Obs ocupa o resto e quebra linha
        },

        // Customização de Cores por Conteúdo
        didParseCell: (data) => {
            if (data.section === 'body' && data.column.index === 1) {
                const type = data.cell.raw as string;
                if (type === 'SAIDA') {
                    data.cell.styles.textColor = [220, 38, 38]; // Vermelho
                } else if (type === 'ENTRADA') {
                    data.cell.styles.textColor = [5, 150, 105]; // Verde Esmeralda
                } else {
                    data.cell.styles.textColor = [71, 85, 105]; // Padrão
                }
            }
        }
    });

    // Rodapé simples com paginação
    const pageCount = doc.internal.pages.length - 1; // Correção para contagem de páginas no jsPDF
    doc.setFontSize(8);
    doc.setTextColor(150);
    for(let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.text(`Página ${i} de ${pageCount}`, pageWidth - 20, doc.internal.pageSize.height - 10, { align: 'right' });
    }

    doc.save("Relatorio_Movimentacoes_RH.pdf");
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[85vh] flex flex-col relative z-10 overflow-hidden animate-fadeIn">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-slate-50">
            <div>
                <h2 className="text-2xl font-serif font-bold text-slate-900">Histórico de Transações</h2>
                <p className="text-sm text-gray-500">Registro completo de entradas, saídas e ajustes.</p>
            </div>
            <div className="flex items-center gap-3">
                <button 
                    onClick={exportHistoryPDF}
                    className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold px-4 py-2 rounded-lg transition-colors shadow-lg"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Baixar PDF
                </button>
                <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>

        {/* List */}
        <div className="overflow-y-auto p-6 custom-scrollbar bg-white flex-grow">
            {sortedHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                    <div className="bg-slate-50 p-4 rounded-full mb-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <p>Nenhuma transação registrada ainda.</p>
                </div>
            ) : (
                <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-white z-10 shadow-sm">
                        <tr className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                            <th className="py-3 px-2">Data/Hora</th>
                            <th className="py-3 px-2">Tipo</th>
                            <th className="py-3 px-2">Produto</th>
                            <th className="py-3 px-2">Descrição</th>
                            <th className="py-3 px-2">Observação</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm">
                        {sortedHistory.map((item) => (
                            <tr key={item.id} className="border-b border-gray-50 hover:bg-slate-50 transition-colors group">
                                <td className="py-3 px-2 font-mono text-slate-500 text-xs">
                                    {new Date(item.date).toLocaleString('pt-BR')}
                                </td>
                                <td className="py-3 px-2">
                                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase border ${getBadgeColor(item.type)}`}>
                                        {item.type}
                                    </span>
                                </td>
                                <td className="py-3 px-2 font-bold text-slate-700">
                                    {item.productName}
                                </td>
                                <td className="py-3 px-2 text-slate-600">
                                    {item.description}
                                </td>
                                <td className="py-3 px-2 text-slate-500 italic text-xs max-w-xs break-words">
                                    {item.observation || '-'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
      </div>
    </div>
  );
};

export default HistoryModal;
