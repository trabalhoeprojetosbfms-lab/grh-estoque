
import React from 'react';
import type { DeliveryItem } from '../types';

interface CartSidebarProps {
  isOpen: boolean;
  cartItems: DeliveryItem[];
  onClose: () => void;
  onUpdateQuantity: (uniqueId: string, newQuantity: number) => void;
  onClearCart: () => void;
  onProcessDelivery: () => void;
}

const CartSidebar: React.FC<CartSidebarProps> = ({ 
    isOpen, 
    cartItems, 
    onClose, 
    onUpdateQuantity, 
    onClearCart,
    onProcessDelivery 
}) => {
  
  const handleCheckout = () => {
    const now = new Date();
    const date = now.toLocaleDateString('pt-BR');
    const time = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const itemsList = cartItems.map(item => `📦 ${item.quantity}x ${item.name}\n   └ Tam: ${item.selectedSize} | Setor: ${item.sector}`).join('\n\n');

    const message = `📋 *RELATÓRIO DE ENTREGA DE FARDAMENTO*

📅 *Data:* ${date} às ${time}
👤 *Responsável:* RH (Aprendiz)

━━━━━━━━━━━━━━━━━━━
*ITENS ENTREGUES:*

${itemsList}
━━━━━━━━━━━━━━━━━━━

📝 *Status:*
( ) Entrega Inicial
( ) Substituição
( ) Devolução`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedMessage}`;

    // Abre WhatsApp
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    // Executa baixa no estoque e gera logs
    onProcessDelivery();
  };


  return (
    <div
      className={`fixed inset-0 z-[60] transition-opacity duration-300 ${
        isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Fechar lista"
      ></div>

      {/* Sidebar */}
      <div
        className={`absolute top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl transform transition-transform duration-300 ease-in-out border-l border-gray-100 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full text-slate-800">
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-slate-50">
            <div>
                <h2 className="text-2xl font-bold font-serif text-slate-900">Lista de Saída</h2>
                <p className="text-xs text-pink-500 uppercase tracking-wider font-bold">Resumo da Entrega</p>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-slate-900 transition-colors p-2 hover:bg-slate-200 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Items */}
          <div className="flex-grow p-6 overflow-y-auto custom-scrollbar bg-white">
            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 opacity-80">
                  <div className="bg-slate-50 p-6 rounded-full mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                  </div>
                  <p className="font-serif text-lg">Nenhum item selecionado</p>
                  <p className="text-sm">Selecione o tamanho para adicionar.</p>
              </div>
            ) : (
              <ul className="space-y-4">
                {cartItems.map((item) => (
                  <li key={item.uniqueId} className="bg-white rounded-xl p-3 flex items-start space-x-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                    <img src={item.imageUrl} alt={item.name} className="w-20 h-20 rounded-lg bg-slate-100 object-cover" />
                    <div className="flex-grow">
                      <div className="flex justify-between items-start">
                          <h4 className="font-bold text-slate-900 text-sm leading-tight pr-2">{item.name}</h4>
                          <span className="text-[10px] font-bold bg-pink-500 text-white px-2 py-1 rounded border border-pink-600 shadow-sm">{item.selectedSize}</span>
                      </div>
                      <p className="text-xs text-slate-500 font-semibold mb-3">{item.sector}</p>
                       <div className="flex items-center justify-between">
                        <div className="flex items-center bg-slate-50 rounded-lg border border-slate-200">
                            <button onClick={() => onUpdateQuantity(item.uniqueId, item.quantity - 1)} className="px-3 py-1 text-slate-600 hover:text-pink-500 hover:bg-white rounded-l-lg transition">-</button>
                            <span className="px-2 text-sm font-bold text-slate-800 w-8 text-center">{item.quantity}</span>
                            <button onClick={() => onUpdateQuantity(item.uniqueId, item.quantity + 1)} className="px-3 py-1 text-slate-600 hover:text-pink-500 hover:bg-white rounded-r-lg transition">+</button>
                        </div>
                        <button onClick={() => onUpdateQuantity(item.uniqueId, 0)} className="text-gray-400 hover:text-red-500 transition-colors p-2" aria-label={`Remover ${item.name}`}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Footer */}
          {cartItems.length > 0 && (
            <div className="p-6 border-t border-gray-100 bg-slate-50">
                <div className="flex justify-between items-center mb-6">
                    <span className="text-gray-500 text-sm font-medium">Total de Peças</span>
                    <span className="text-2xl font-bold text-slate-900">{cartItems.reduce((acc, item) => acc + item.quantity, 0)}</span>
                </div>
              <button 
                onClick={handleCheckout}
                className="w-full bg-slate-900 hover:bg-pink-500 text-white font-bold py-4 rounded-xl transition-all duration-300 transform hover:-translate-y-1 shadow-lg hover:shadow-pink-500/30 mb-3 flex items-center justify-center gap-2">
                <span>Gerar Relatório & Baixar Estoque</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>
              <button onClick={onClearCart} className="w-full text-sm text-gray-400 hover:text-red-500 transition-colors py-2">
                Limpar lista
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartSidebar;
