import React, { useState } from 'react';
import Header from './components/Header';
import ProductList from './components/ProductList';
import Hero from './components/Hero';
import Footer from './components/Footer';
import ChatAssistant from './components/ChatAssistant';
import HistoryModal from './components/HistoryModal';
import type { UniformItem, Transaction } from './types';
import * as XLSX from 'xlsx';
import { jsPDF } from "jspdf";
import autoTable from 'jspdf-autotable';

// Dados iniciais de exemplo com Grade de Tamanhos
const initialUniforms: UniformItem[] = [
  {
    id: 1,
    name: 'Camisa Polo Institucional',
    sector: 'Administrativo',
    sizes: { 'P': 5, 'M': 42, 'G': 12, 'GG': 3 },
    imageUrl: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&q=80&w=600',
    description: 'Camisa polo padrão azul marinho com logo bordado no peito.'
  },
  {
    id: 2,
    name: 'Calça Jeans Operacional',
    sector: 'Operacional',
    sizes: { '38': 2, '40': 10, '42': 15, '44': 8, '46': 4 },
    imageUrl: 'https://images.unsplash.com/photo-1542272617-08f083157f0d?auto=format&fit=crop&q=80&w=600',
    description: 'Jeans reforçado com costura dupla para alta durabilidade.'
  },
  {
    id: 3,
    name: 'Botina de Segurança',
    sector: 'Segurança',
    sizes: { '39': 5, '40': 8, '41': 12, '42': 6 },
    imageUrl: 'https://images.unsplash.com/photo-1603487742131-4160d6986ba2?auto=format&fit=crop&q=80&w=600',
    description: 'Botina de couro com bico de composite e solado antiderrapante.'
  },
  {
    id: 4,
    name: 'Camiseta Malha Fria',
    sector: 'Logística',
    sizes: { 'P': 20, 'M': 50, 'G': 100, 'GG': 30, 'XG': 10 },
    imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=600',
    description: 'Camiseta cinza mescla, tecido leve para movimentação no estoque.'
  },
  {
    id: 5,
    name: 'Jaleco Brim Pesado',
    sector: 'Manutenção',
    sizes: { 'M': 2, 'G': 5, 'GG': 5, 'XG': 1 },
    imageUrl: 'https://images.unsplash.com/photo-1517677208171-0bc6799a6366?auto=format&fit=crop&q=80&w=600',
    description: 'Jaleco manga longa para proteção contra sujeira e abrasão.'
  },
  {
    id: 6,
    name: 'Cinto Operacional',
    sector: 'Acessórios',
    sizes: { 'Único': 30 },
    imageUrl: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&q=80&w=600',
    description: 'Cinto de lona preto ajustável.'
  }
];

const App: React.FC = () => {
  const [products, setProducts] = useState<UniformItem[]>(initialUniforms);
  const [history, setHistory] = useState<Transaction[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Helper para adicionar log
  const addHistoryLog = (type: Transaction['type'], productName: string, description: string, observation?: string) => {
    const newLog: Transaction = {
        id: Date.now() + Math.random(), // Ensure unique ID
        date: new Date().toISOString(),
        type,
        productName,
        description,
        observation: observation || ''
    };
    setHistory(prev => [newLog, ...prev]);
  };

  const handleAddProduct = (initialData?: Partial<UniformItem>) => {
    const newId = Math.max(...products.map(p => p.id), 0) + 1;
    const newName = initialData?.name || 'Nova Peça';
    const newProduct: UniformItem = {
      id: newId,
      name: newName,
      sector: initialData?.sector || 'Setor',
      sizes: initialData?.sizes || { 'P': 0, 'M': 0, 'G': 0 },
      imageUrl: initialData?.imageUrl || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=600',
      description: initialData?.description || 'Descrição da nova peça de fardamento.'
    };
    
    setProducts(prev => [...prev, newProduct]);
    addHistoryLog('cadastro', newName, 'Item adicionado ao inventário', `Setor: ${newProduct.sector}`);
    return newProduct;
  };

  const handleUpdateProduct = (updatedProduct: UniformItem) => {
    // 1. Identificar mudanças e registrar no histórico ANTES de atualizar o estado
    const oldProduct = products.find(p => p.id === updatedProduct.id);
    
    if (oldProduct) {
      // Comparar Tamanhos
      const allSizes = new Set([...Object.keys(oldProduct.sizes), ...Object.keys(updatedProduct.sizes)]);
      
      allSizes.forEach(size => {
          const oldQty = oldProduct.sizes[size] || 0;
          const newQty = updatedProduct.sizes[size] || 0;
          const diff = newQty - oldQty;

          if (diff !== 0) {
              if (diff > 0) {
                  addHistoryLog('entrada', updatedProduct.name, `Entrada de ${diff} un. Tam ${size}`, `Estoque anterior: ${oldQty} ➝ Atual: ${newQty}`);
              } else {
                  addHistoryLog('saida', updatedProduct.name, `Retirada de ${Math.abs(diff)} un. Tam ${size}`, `Estoque anterior: ${oldQty} ➝ Atual: ${newQty}`);
              }
          }
      });

      // Comparar Informações Cadastrais (Nome, Setor, Descrição)
      const oldInfo = { name: oldProduct.name, sector: oldProduct.sector, description: oldProduct.description };
      const newInfo = { name: updatedProduct.name, sector: updatedProduct.sector, description: updatedProduct.description };
      
      if (JSON.stringify(oldInfo) !== JSON.stringify(newInfo)) {
           addHistoryLog('ajuste', updatedProduct.name, 'Dados cadastrais atualizados', 'Alteração de nome, setor ou descrição');
      }
    }

    // 2. Atualizar o estado dos produtos
    setProducts(prevProducts => 
      prevProducts.map(product => 
        product.id === updatedProduct.id ? updatedProduct : product
      )
    );
  };

  const handleDeleteProduct = (id: number) => {
    const product = products.find(p => p.id === id);
    if (product) {
        addHistoryLog('remocao', product.name, 'Item removido do estoque', `Setor: ${product.sector}`);
    }
    setProducts(prevProducts => prevProducts.filter(p => p.id !== id));
  };

  // Funções de Exportação
  const exportToExcel = () => {
    const data = products.map(p => {
        const sizesStr = Object.entries(p.sizes)
            .map(([size, qty]) => `${size}: ${qty}`)
            .join(', ');
        
        const total = (Object.values(p.sizes) as number[]).reduce((a: number, b: number) => a + b, 0);

        return {
            "ID": p.id,
            "Produto": p.name,
            "Setor": p.sector,
            "Descrição": p.description,
            "Grade de Tamanhos": sizesStr,
            "Total em Estoque": total
        };
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Estoque");
    XLSX.writeFile(wb, "Relatorio_Estoque_RH.xlsx");
    
    addHistoryLog('ajuste', 'Sistema', 'Relatório Excel (XLSX) baixado', 'Exportação completa do estoque');
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    // --- CABEÇALHO DO DOCUMENTO (DESIGN PREMIUM) ---
    
    // Título Principal Centralizado
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(30, 41, 59); // Slate 900
    doc.text("Relatório de Estoque - RH", pageWidth / 2, 20, { align: "center" });

    // Subtítulo (Data)
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // Slate 500
    doc.text(`Posição de estoque em: ${new Date().toLocaleString('pt-BR')}`, pageWidth / 2, 28, { align: "center" });

    // Linha decorativa
    doc.setDrawColor(236, 72, 153); // Pink 500
    doc.setLineWidth(1);
    doc.line(20, 33, pageWidth - 20, 33);

    const tableData = products.map(p => {
        const total = (Object.values(p.sizes) as number[]).reduce((a: number, b: number) => a + b, 0);
        const sizesStr = Object.entries(p.sizes)
            .map(([size, qty]) => `${size}: ${qty}`)
            .join('\n'); // Quebra de linha para cada tamanho

        return [p.name, p.sector, sizesStr || "(Vazio)", total];
    });

    autoTable(doc, {
        head: [['Produto', 'Setor', 'Grade Detalhada', 'Total']],
        body: tableData,
        startY: 40,
        theme: 'grid', // Tema Grid
        
        // Estilos Gerais (Idêntico ao Histórico)
        styles: { 
            fontSize: 9, 
            cellPadding: 4, 
            font: "helvetica",
            valign: 'middle',
            lineColor: [226, 232, 240], // Slate 200
            lineWidth: 0.1,
            textColor: [51, 65, 85] // Slate 700
        },
        
        // Estilo do Cabeçalho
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

        // Configuração de Colunas
        columnStyles: {
            0: { cellWidth: 70, halign: 'left' }, // Produto
            1: { cellWidth: 35, halign: 'center' }, // Setor
            2: { cellWidth: 'auto', halign: 'left' }, // Grade
            3: { cellWidth: 25, halign: 'center', fontStyle: 'bold' } // Total
        },

        // Customização: Cor do Total
        didParseCell: (data) => {
            if (data.section === 'body' && data.column.index === 3) {
                const total = data.cell.raw as number;
                if (total === 0) {
                    data.cell.styles.textColor = [220, 38, 38]; // Vermelho
                } else if (total < 10) {
                    data.cell.styles.textColor = [234, 179, 8]; // Amarelo/Laranja
                } else {
                    data.cell.styles.textColor = [5, 150, 105]; // Verde
                }
            }
        }
    });

    // Rodapé com paginação
    const pageCount = doc.internal.pages.length - 1;
    doc.setFontSize(8);
    doc.setTextColor(150);
    for(let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.text(`Página ${i} de ${pageCount}`, pageWidth - 20, doc.internal.pageSize.height - 10, { align: 'right' });
    }

    doc.save("Relatorio_Estoque_RH.pdf");
    addHistoryLog('ajuste', 'Sistema', 'Relatório PDF baixado', 'Exportação completa do estoque');
  };


  return (
    <div className="bg-slate-50 text-slate-900 flex flex-col min-h-screen font-sans">
      <Header 
        onHistoryClick={() => setIsHistoryOpen(true)}
        onExportExcel={exportToExcel}
        onExportPDF={exportToPDF}
      />
      <Hero />
      <main className="flex-grow">
        <ProductList 
          products={products} 
          onUpdateProduct={handleUpdateProduct}
          onAddProduct={handleAddProduct}
          onDeleteProduct={handleDeleteProduct}
        />
      </main>
      <Footer />
      
      <HistoryModal 
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
      />

      <ChatAssistant 
        products={products}
        history={history}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
      />
    </div>
  );
};

export default App;