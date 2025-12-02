
import React from 'react';

const Hero: React.FC = () => {
  return (
    <div className="relative h-[45vh] bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&q=80&w=1600&grayscale&blur=2')" }}>
      <div className="absolute inset-0 bg-slate-900/70"></div>
      <div className="relative z-10 flex flex-col justify-center items-center h-full text-center text-white px-4 container mx-auto">
        <span className="bg-pink-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest mb-4 shadow-lg">Controle Interno</span>
        <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-4 font-serif">Estoque RH</h1>
        <p className="text-lg md:text-xl max-w-2xl mb-8 text-gray-300 font-light">
          Gerencie o estoque de fardamentos, controle numerações e registre entregas para os colaboradores com facilidade.
        </p>
      </div>
    </div>
  );
};

export default Hero;
