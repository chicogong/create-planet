import localforage from 'localforage';

export interface PortfolioItem {
  id: string;
  prompt: string;
  sketchBase64?: string;
  generatedImageUrl?: string;
  story?: string | null;
  createdAt: number;
}

const PORTFOLIO_KEY = 'create_planet_portfolio';

export async function saveToPortfolio(item: PortfolioItem): Promise<void> {
  const current = await getPortfolio();
  const updated = [item, ...current.filter(i => i.id !== item.id)];
  await localforage.setItem(PORTFOLIO_KEY, updated);
}

export async function getPortfolio(): Promise<PortfolioItem[]> {
  const data = await localforage.getItem<PortfolioItem[]>(PORTFOLIO_KEY);
  return data || [];
}

export async function deleteFromPortfolio(id: string): Promise<void> {
  const current = await getPortfolio();
  const updated = current.filter(i => i.id !== id);
  await localforage.setItem(PORTFOLIO_KEY, updated);
}
