
import React, { useRef, useState } from 'react';
import type { UniformItem } from '../types';

interface ProductCardProps {
  product: UniformItem;
  onUpdateProduct: (product: UniformItem) => void;
  onDeleteProduct: (id: number) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onUpdateProduct, onDeleteProduct }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState(false);
  
  // Local state for editing form
  const [editForm, setEditForm] = useState(product);
  const [newSizeName, setNewSizeName] = useState('');

  // Calcula total em estoque
  const totalStock = (Object.values(product.sizes) as number[]).reduce((a, b) => a + b, 0);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          const updated = { ...product, imageUrl: reader.result };
          onUpdateProduct(updated);
          setEditForm(prev => ({ ...prev, imageUrl: reader.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    onUpdateProduct(editForm);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditForm(product);
    setIsEditing(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
        ...prev,
        [name]: value
    }));
  };

  const handleStockChange = (size: string, value: string) => {
    const newStock = parseInt(value) || 0;
    setEditForm(prev => ({
        ...prev,
        sizes: {
            ...prev.sizes,
            [size]: newStock
        }
    }));
  };

  const handleAddSize = () => {
      if (newSizeName.trim()) {
          setEditForm(prev => ({
              ...prev,
              sizes: {
                  ...prev.sizes,
                  [newSizeName.trim().toUpperCase()]: 0
              }
          }));
          setNewSizeName('');
      }
  };

  const handleDeleteSize = (sizeToDelete: string) => {
    setEditForm(prev => {
        const updatedSizes = { ...prev.sizes };
        delete updatedSizes[sizeToDelete];
        return {
            ...prev,
            sizes: updatedSizes
        };
    });
  };

  // Sort keys for display
  const allExistingKeys = Object.keys(editForm.sizes);
  const displayEditKeys = Array.from(new Set([...allExistingKeys])).sort((a,b) => {
      const nA = parseInt(a);
      const nB = parseInt(b);
      if(!isNaN(nA) && !isNaN(nB)) return nA - nB;
      const order = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'XXG', 'XGG', 'Único'];
      const idxA = order.indexOf(a);
      const idxB = order.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      return a.localeCompare(b);
  });


  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden h-full flex flex-col transform transition-all hover:shadow-2xl border border-slate-100 relative group">
      
      {/* Action Buttons */}
      <div className="absolute top-4 right-4 z-20 flex gap-2 transition-opacity">
        {deleteConfirmation ? (
            <div className="flex gap-2 items-center bg-white/95 p-1 rounded-full shadow-xl backdrop-blur-md border border-red-100 animate-fadeIn">
                <span className="text-[10px] font-bold text-red-500 pl-2">Excluir?</span>
                <button onClick={() => onDeleteProduct(product.id)} className="bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 shadow-md" title="Confirmar">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                </button>
                <button onClick={() => setDeleteConfirmation(false)} className="bg-slate-200 text-slate-600 p-1.5 rounded-full hover:bg-slate-300" title="Cancelar">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        ) : isEditing ? (
            <>
                <button onClick={handleSave} className="bg-emerald-500 text-white p-2 rounded-full shadow-lg hover:bg-emerald-600 transform hover:scale-105 transition-all" title="Salvar">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                </button>
                <button onClick={handleCancel} className="bg-slate-500 text-white p-2 rounded-full shadow-lg hover:bg-slate-600 transform hover:scale-105 transition-all" title="Cancelar">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </>
        ) : (
            <>
                 <button onClick={() => setIsEditing(true)} className="bg-white/90 text-slate-800 p-2 rounded-full shadow-lg hover:bg-pink-500 hover:text-white backdrop-blur-sm transform hover:scale-105 transition-all border border-slate-100" title="Editar Peça">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                </button>
                <button onClick={() => setDeleteConfirmation(true)} className="bg-white/90 text-slate-800 p-2 rounded-full shadow-lg hover:bg-red-500 hover:text-white backdrop-blur-sm transform hover:scale-105 transition-all border border-slate-100" title="Excluir Peça">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </button>
            </>
        )}
      </div>

      <div className="relative h-48 overflow-hidden bg-slate-100 shrink-0">
        <img 
            src={product.imageUrl} 
            alt={product.name} 
            className="w-full h-full object-cover" 
        />
        <div className="absolute inset-0 bg-black/10"></div>
        
        {/* Setor Tag */}
        {isEditing ? (
            <div className="absolute top-4 left-4 z-10">
                 <input 
                    type="text" 
                    name="sector"
                    value={editForm.sector}
                    onChange={handleChange}
                    className="text-[10px] font-bold px-2 py-1 rounded shadow-lg uppercase tracking-wide bg-white text-slate-900 border border-slate-300 w-24"
                    placeholder="Setor"
                />
            </div>
        ) : (
            <div className="absolute top-4 left-4 bg-slate-900 text-white text-[10px] font-bold px-3 py-1 rounded shadow-lg uppercase tracking-wide">
                {product.sector}
            </div>
        )}

        <button 
            onClick={handleImageClick}
            className="absolute bottom-4 right-4 bg-white/80 hover:bg-pink-500 hover:text-white text-slate-800 p-2 rounded-full shadow-lg backdrop-blur-sm transition-all"
            title="Alterar foto"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        </button>
        <input 
            type="file" 
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
        />
      </div>
      
      <div className="p-5 flex-grow flex flex-col">
        <div className="mb-2">
            {isEditing ? (
                 <input 
                    type="text" 
                    name="name"
                    value={editForm.name}
                    onChange={handleChange}
                    className="text-lg font-serif font-bold text-slate-900 mb-1 leading-tight border-b border-pink-500 outline-none w-full bg-transparent"
                    placeholder="Nome da Peça"
                />
            ) : (
                <h3 className="text-lg font-serif font-bold text-slate-900 mb-1 leading-tight">{product.name}</h3>
            )}

            {isEditing ? (
                <textarea 
                    name="description"
                    value={editForm.description}
                    onChange={handleChange}
                    className="text-gray-500 text-xs mb-2 w-full border border-gray-200 rounded p-1 h-12 resize-none"
                    placeholder="Descrição"
                />
            ) : (
                 <p className="text-gray-500 text-xs mb-2 line-clamp-2 h-8">{product.description}</p>
            )}
        </div>

        {/* ÁREA DE TAMANHOS E ESTOQUE */}
        <div className="flex-grow flex flex-col justify-end">
            <div className="flex justify-between items-center mb-2 border-t border-slate-100 pt-2">
                <span className="text-[10px] uppercase font-bold text-gray-400">
                    {isEditing ? 'Editar Estoque (Qtd)' : 'Estoque por Tamanho'}
                </span>
                <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                    Total: {totalStock}
                </span>
            </div>

            <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto custom-scrollbar p-1">
                {isEditing ? (
                    // MODO EDIÇÃO: Inputs para cada tamanho
                    <>
                    {displayEditKeys.map((size) => (
                        <div key={size} className="flex flex-col items-center relative p-1 border border-slate-100 rounded bg-slate-50">
                            {/* Botão de Excluir Tamanho */}
                            <button 
                                onClick={() => handleDeleteSize(size)}
                                className="absolute -top-2 -right-2 bg-red-100 text-red-500 hover:bg-red-500 hover:text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold transition-all shadow-sm z-10"
                                title={`Excluir tamanho ${size}`}
                            >
                                ✕
                            </button>
                            
                            <label className="text-[10px] font-bold text-slate-500 mb-1">{size}</label>
                            <input 
                                type="number" 
                                value={editForm.sizes[size] || 0} 
                                onChange={(e) => handleStockChange(size, e.target.value)}
                                className="w-full text-center border border-gray-300 rounded text-sm py-1 focus:border-pink-500 focus:outline-none bg-white"
                            />
                        </div>
                    ))}
                    <div className="col-span-4 mt-2 border-t border-slate-100 pt-2 flex gap-2">
                         <input 
                            type="text" 
                            placeholder="Novo Tam" 
                            value={newSizeName}
                            onChange={(e) => setNewSizeName(e.target.value)}
                            className="flex-grow text-xs border border-gray-300 rounded px-2"
                         />
                         <button 
                            onClick={handleAddSize}
                            className="bg-slate-200 hover:bg-emerald-500 hover:text-white text-slate-600 text-xs font-bold px-3 py-1 rounded"
                         >
                             +
                         </button>
                    </div>
                    </>
                ) : (
                    // MODO VISUALIZAÇÃO
                    (Object.entries(product.sizes) as [string, number][]).sort((a,b) => {
                         const order = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'XXG', 'XGG', 'Único'];
                         const idxA = order.indexOf(a[0]);
                         const idxB = order.indexOf(b[0]);
                         if (idxA !== -1 && idxB !== -1) return idxA - idxB;
                         return parseInt(a[0]) - parseInt(b[0]);
                    }).map(([size, stock]) => {
                        const hasStock = stock > 0;
                        return (
                            <div
                                key={size}
                                className={`
                                    flex flex-col items-center justify-center p-1 rounded-lg border border-slate-200 bg-white
                                `}
                            >
                                <span className="text-xs font-bold text-slate-800">
                                    {size}
                                </span>
                                <span className={`text-[10px] font-bold ${hasStock ? (stock < 5 ? 'text-red-500' : 'text-emerald-600') : 'text-slate-300'}`}>
                                    {stock}
                                </span>
                            </div>
                        )
                    })
                )}
            </div>
            
            {!isEditing && totalStock === 0 && (
                <div className="mt-2 text-center text-red-500 text-xs font-bold bg-red-50 py-2 rounded">
                    Produto Esgotado
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
