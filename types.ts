
export interface UniformItem {
  id: number;
  name: string;
  sector: string; // Ex: Administrativo, Operacional, Logística
  sizes: Record<string, number>; // Ex: { 'P': 10, 'M': 5, 'G': 0 }
  imageUrl: string;
  description: string;
}

export interface DeliveryItem {
  id: number; // ID do produto original
  uniqueId: string; // ID único para o carrinho (produtoID + tamanho)
  name: string;
  sector: string;
  imageUrl: string;
  selectedSize: string; // Tamanho escolhido (ex: 'P')
  quantity: number; // Quantidade sendo entregue deste tamanho
}

export interface Transaction {
  id: number;
  date: string; // ISO String ou formatada
  type: 'entrada' | 'saida' | 'ajuste' | 'cadastro' | 'remocao';
  productName: string;
  description: string;
  observation?: string; // Novo campo para detalhes extras
}
