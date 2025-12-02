
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-gray-200">
      <div className="container mx-auto px-6 py-6 text-center text-gray-500">
        <p className="text-sm">&copy; {new Date().getFullYear()} Gestão de Fardamento RH. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
};

export default Footer;
