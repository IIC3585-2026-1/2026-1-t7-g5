export const CRYPTO_CHANGED_EVENT = 'crypto-changed';

export interface CryptoSelectionItem {
	id: string;
	name: string;
	symbol: string;
	image: string;
}

declare global {
	interface Window {
		__cryptoDashboardSelection?: CryptoSelectionItem[];
	}
}

export function dispatchCryptoChanged(detail: CryptoSelectionItem[]) {
	const selection = detail.map((crypto) => ({ ...crypto }));
	window.__cryptoDashboardSelection = selection;
	window.dispatchEvent(new CustomEvent(CRYPTO_CHANGED_EVENT, { detail: selection }));
}

export function getLatestCryptoSelection(): CryptoSelectionItem[] | undefined {
	return window.__cryptoDashboardSelection?.map((crypto) => ({ ...crypto }));
}
