
import React from 'react';

const About: React.FC = () => {
    return (
        <section className="py-20 bg-white text-slate-800">
            <div className="container mx-auto px-6">
                <div className="flex flex-col md:flex-row items-center gap-16">
                    <div className="md:w-1/2 relative">
                        <div className="absolute -top-4 -left-4 w-full h-full border-2 border-pink-500 rounded-lg"></div>
                        <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800" alt="Armazém de Fardamentos" className="rounded-lg shadow-2xl w-full object-cover relative z-10" />
                    </div>
                    <div className="md:w-1/2">
                        <h2 className="text-4xl font-serif font-bold text-slate-900 mb-6 relative inline-block">
                            Normas de Fardamento
                            <span className="absolute bottom-1 left-0 w-1/3 h-2 bg-pink-500 opacity-30"></span>
                        </h2>
                        <h3 className="text-pink-500 font-bold uppercase tracking-wide text-xs mb-6">Procedimento Operacional Padrão</h3>
                        <p className="text-gray-600 mb-6 leading-relaxed text-lg">
                            O controle eficiente do fardamento garante a segurança e a padronização visual da empresa. Como setor responsável, devemos monitorar rigorosamente a entrega, troca e devolução de cada peça.
                        </p>
                        <div className="space-y-4 mb-8">
                            <div className="flex items-start gap-3">
                                <div className="mt-1 bg-pink-100 p-1 rounded">
                                    <svg className="w-4 h-4 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                                </div>
                                <p className="text-gray-700"><strong>Trocas:</strong> Apenas mediante apresentação da peça danificada.</p>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="mt-1 bg-pink-100 p-1 rounded">
                                    <svg className="w-4 h-4 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                                </div>
                                <p className="text-gray-700"><strong>Novos Colaboradores:</strong> Kit completo entregue na integração.</p>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="mt-1 bg-pink-100 p-1 rounded">
                                    <svg className="w-4 h-4 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                                </div>
                                <p className="text-gray-700"><strong>EPIs:</strong> Devem respeitar a validade do CA (Certificado de Aprovação).</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default About;
