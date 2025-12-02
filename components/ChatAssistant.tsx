
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Content, Part, Tool, Type } from "@google/genai";
import type { UniformItem, Transaction } from '../types';

interface ChatAssistantProps {
  products: UniformItem[];
  history: Transaction[];
  onAddProduct: (data?: Partial<UniformItem>) => void;
  onUpdateProduct: (product: UniformItem) => void;
  onDeleteProduct: (id: number) => void;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

// Definição das Ferramentas (Tools)
const toolsDef: Tool[] = [
  {
    functionDeclarations: [
      {
        name: 'update_stock',
        description: 'Atualiza a quantidade em estoque de um tamanho específico de um produto. Use para correção de contagem ou ajustes manuais.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            productId: { type: Type.NUMBER, description: 'ID do produto' },
            size: { type: Type.STRING, description: 'Tamanho a atualizar (Ex: P, M, G, 40, 42)' },
            quantity: { type: Type.NUMBER, description: 'Nova quantidade total para este tamanho' }
          },
          required: ['productId', 'size', 'quantity']
        }
      },
      {
        name: 'update_product_info',
        description: 'Atualiza informações gerais de um produto (nome, setor, descrição).',
        parameters: {
          type: Type.OBJECT,
          properties: {
            productId: { type: Type.NUMBER, description: 'ID do produto' },
            name: { type: Type.STRING, description: 'Novo nome do produto' },
            sector: { type: Type.STRING, description: 'Novo setor do produto' },
            description: { type: Type.STRING, description: 'Nova descrição do produto' }
          },
          required: ['productId']
        }
      },
      {
        name: 'add_new_product',
        description: 'Adiciona um novo produto ao estoque.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING, description: 'Nome do produto' },
                sector: { type: Type.STRING, description: 'Setor do produto' },
                description: { type: Type.STRING, description: 'Descrição do produto' }
            },
            required: ['name', 'sector']
        }
      },
      {
        name: 'delete_product',
        description: 'Remove um produto do estoque pelo ID.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                productId: { type: Type.NUMBER, description: 'ID do produto a ser removido' }
            },
            required: ['productId']
        }
      }
    ]
  }
];

const ChatAssistant: React.FC<ChatAssistantProps> = ({ 
    products,
    history,
    onAddProduct,
    onUpdateProduct,
    onDeleteProduct
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Olá! Sou seu assistente de RH. Posso analisar o estoque, gerar relatórios de consumo e ajudar na organização. Como posso ajudar?' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Refs para funções de update
  const actionsRef = useRef({ onAddProduct, onUpdateProduct, onDeleteProduct, products });
  useEffect(() => {
    actionsRef.current = { onAddProduct, onUpdateProduct, onDeleteProduct, products };
  }, [onAddProduct, onUpdateProduct, onDeleteProduct, products]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  // Função que executa as ferramentas locais
  const executeTool = (name: string, args: any): string => {
    const { products, onUpdateProduct, onAddProduct, onDeleteProduct } = actionsRef.current;

    if (name === 'update_stock') {
        const product = products.find(p => p.id == args.productId);
        if (!product) return `Erro: Produto ID ${args.productId} não encontrado.`;
        
        const sizeKey = Object.keys(product.sizes).find(k => k.toUpperCase() === args.size.toUpperCase()) || args.size.toUpperCase();
        
        const updatedProduct = {
            ...product,
            sizes: {
                ...product.sizes,
                [sizeKey]: args.quantity
            }
        };
        onUpdateProduct(updatedProduct);
        return `Sucesso: Estoque de ${product.name} (Tam: ${sizeKey}) atualizado para ${args.quantity}.`;
    }

    if (name === 'update_product_info') {
        const product = products.find(p => p.id == args.productId);
        if (!product) return `Erro: Produto ID ${args.productId} não encontrado.`;

        const updatedProduct = { ...product };
        if (args.name) updatedProduct.name = args.name;
        if (args.sector) updatedProduct.sector = args.sector;
        if (args.description) updatedProduct.description = args.description;

        onUpdateProduct(updatedProduct);
        return `Sucesso: Informações de ${product.name} atualizadas.`;
    }

    if (name === 'add_new_product') {
        onAddProduct({
            name: args.name,
            sector: args.sector,
            description: args.description || '',
            sizes: { 'P': 0, 'M': 0, 'G': 0 }
        });
        return `Sucesso: Produto ${args.name} criado.`;
    }

    if (name === 'delete_product') {
        const product = products.find(p => p.id == args.productId);
        if (!product) return `Erro: Produto ID ${args.productId} não encontrado.`;
        onDeleteProduct(Number(args.productId));
        return `Sucesso: Produto ${product.name} removido do estoque.`;
    }

    return 'Erro: Ferramenta desconhecida.';
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const systemInstruction = `
        Você é um Assistente Analista de Estoque de RH.
        
        SEU PAPEL:
        Analisar dados de fardamento, identificar padrões de consumo e ajudar na organização.

        INTERPRETAÇÃO DE DADOS (Histórico):
        - 'entrada': Significa reposição de estoque (Compras, Devoluções de limpos).
        - 'saida': Significa entrega para colaborador (Consumo). ISSO É O MAIS IMPORTANTE PARA RELATÓRIOS DE USO.
        - 'ajuste': Alterações gerais ou cadastrais.

        ESTOQUE ATUAL:
        ${JSON.stringify(products.map(p => ({
            id: p.id,
            nome: p.name,
            setor: p.sector,
            total: Object.values(p.sizes).reduce((a: number, b: number) => a + b, 0),
            detalhe: p.sizes
        })), null, 2)}

        HISTÓRICO RECENTE:
        ${JSON.stringify(history.slice(0, 100), null, 2)}
        
        INSTRUÇÕES:
        1. Se perguntarem "o que saiu", filtre o histórico pelo tipo 'saida'.
        2. Se perguntarem "o que entrou", filtre pelo tipo 'entrada'.
        3. Se pedirem um relatório, seja analítico: "Saíram X peças no total, sendo Y calças e Z camisas".
        4. Ao modificar estoque com tools, o sistema gerará o log automaticamente, você não precisa avisar "vou gerar log".
      `;

      const historyContent: Content[] = messages.slice(1).map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text } as Part]
      }));

      historyContent.push({
        role: 'user',
        parts: [{ text: userMessage } as Part]
      });

      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: historyContent,
        config: {
          systemInstruction: systemInstruction,
          tools: toolsDef
        }
      });

      const functionCalls = result.functionCalls;

      if (functionCalls && functionCalls.length > 0) {
         const functionResponses = [];
         
         const modelParts = result.candidates?.[0]?.content?.parts || [];
         historyContent.push({
             role: 'model',
             parts: modelParts
         });

         for (const call of functionCalls) {
            if (call && call.name && call.args) {
                const toolResult = executeTool(call.name, call.args);
                functionResponses.push({
                    functionResponse: {
                        name: call.name,
                        response: { result: toolResult },
                        id: call.id
                    }
                });
            }
         }

         const finalResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [...historyContent, { role: 'user', parts: functionResponses }],
            config: { systemInstruction }
         });

         const textResponse = finalResponse.text || "Operação concluída.";
         setMessages(prev => [...prev, { role: 'model', text: textResponse }]);

      } else {
         const textResponse = result.text || "Não consegui gerar uma resposta.";
         setMessages(prev => [...prev, { role: 'model', text: textResponse }]);
      }

    } catch (error) {
      console.error('Erro na IA:', error);
      setMessages(prev => [...prev, { role: 'model', text: 'Desculpe, ocorreu um erro técnico ao processar seu pedido. Verifique o console.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Janela do Chat */}
      <div 
        className={`bg-white rounded-2xl shadow-2xl border border-slate-200 mb-4 transition-all duration-300 overflow-hidden flex flex-col ${
          isOpen ? 'w-[350px] h-[500px] opacity-100 translate-y-0' : 'w-[350px] h-0 opacity-0 translate-y-10 pointer-events-none'
        }`}
      >
        {/* Header Chat */}
        <div className="bg-slate-900 p-4 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h3 className="text-white font-bold text-sm">Analista Virtual</h3>
              <p className="text-slate-400 text-xs flex items-center gap-1">
                <span className="w-2 h-2 bg-emerald-500 rounded-full inline-block animate-pulse"></span>
                RH Inteligente
              </p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Área de Mensagens */}
        <div className="flex-grow p-4 overflow-y-auto bg-slate-50 custom-scrollbar space-y-3">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div 
                className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user' 
                    ? 'bg-slate-800 text-white rounded-tr-none' 
                    : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-tl-none shadow-sm flex gap-1 items-center">
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></span>
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-3 bg-white border-t border-slate-100 shrink-0">
          <div className="flex gap-2 items-center bg-slate-100 rounded-full px-4 py-2 border border-transparent focus-within:border-pink-500 focus-within:bg-white transition-all">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Digite seu pedido..."
              className="flex-grow bg-transparent outline-none text-sm text-slate-800 placeholder-slate-400"
              disabled={isLoading}
            />
            <button 
              onClick={handleSendMessage}
              disabled={isLoading || !input.trim()}
              className="text-pink-500 hover:text-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </button>
          </div>
          <div className="text-center mt-2">
            <p className="text-[10px] text-slate-400">Powered by Gemini AI</p>
          </div>
        </div>
      </div>

      {/* Botão Flutuante */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all duration-300 transform hover:scale-105 ${
            isOpen ? 'bg-slate-700 rotate-90' : 'bg-pink-600 hover:bg-pink-500 animate-bounce-slow'
        }`}
        aria-label="Assistente Virtual"
      >
        {isOpen ? (
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
        ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
        )}
      </button>
    </div>
  );
};

export default ChatAssistant;
