
import React from 'react';
import type { UniformItem } from '../types';
import ProductCard from './ProductCard';

const PlusIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

interface ProductListProps {
  products: UniformItem[];
  onUpdateProduct: (product: UniformItem) => void;
  onAddProduct: () => void;
  onDeleteProduct: (id: number) => void;
}

const ProductList: React.FC<ProductListProps> = ({ 
    products, 
    onUpdateProduct,
    onAddProduct,
    onDeleteProduct
}) => {
  return (
    <section className="py-12 bg-slate-50 min-h-screen border-t border-slate-200">
      <div className="container mx-auto px-6">
        {/* Header da Seção */}
        <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-10 gap-4">
            <div>
                <h2 className="text-3xl font-serif text-slate-900 font-bold leading-tight">Estoque Geral</h2>
                <p className="text-gray-500 text-sm mt-1">
                    {products.length} {products.length === 1 ? 'modelo cadastrado' : 'modelos cadastrados'}
                </p>
            </div>
            <button 
                onClick={() => onAddProduct()}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg hover:shadow-emerald-500/30 transition-all transform hover:-translate-y-1 active:scale-95"
            >
                <PlusIcon className="w-5 h-5" />
                <span>Adicionar Nova Peça</span>
            </button>
        </div>

        {/* Grid de Produtos */}
        {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-300 text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                    <PlusIcon className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-xl font-serif font-bold text-slate-700 mb-2">Estoque Vazio</h3>
                <p className="text-gray-500 max-w-md mb-6">Não há peças cadastradas no momento. Comece adicionando os uniformes e EPIs.</p>
                <button 
                    onClick={() => onAddProduct()} 
                    className="text-pink-500 font-bold hover:text-pink-600 underline"
                >
                    Adicionar o primeiro item
                </button>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-8 pb-20">
                {products.map((product) => (
                    <div key={product.id} className="h-full">
                        <ProductCard 
                            product={product} 
                            onUpdateProduct={onUpdateProduct}
                            onDeleteProduct={onDeleteProduct}
                        />
                    </div>
                ))}
            </div>
        )}
      </div>
    </section>
  );
};

export default ProductList;
