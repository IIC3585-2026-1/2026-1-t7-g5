<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import {
		CRYPTO_CHANGED_EVENT,
		getLatestCryptoSelection,
		type CryptoSelectionItem,
	} from '../lib/crypto-events';

	interface Props {
		initialCryptos: CryptoSelectionItem[];
	}

	interface PriceData {
		usd?: number;
		usd_24h_change?: number;
	}

	const PRICE_URL = 'https://api.coingecko.com/api/v3/simple/price';
	const POLLING_INTERVAL_MS = 5_000;

	let { initialCryptos }: Props = $props();
	let eventSelection = $state<CryptoSelectionItem[] | undefined>();
	let selectedCryptos = $derived(eventSelection ?? initialCryptos.slice(0, 3));
	let prices = $state<Record<string, PriceData>>({});
	let isUpdating = $state(false);
	let errorMessage = $state('');
	let lastUpdated = $state<Date | null>(null);
	let intervalId: ReturnType<typeof setInterval> | undefined;
	let activeRequest: AbortController | undefined;

	function formatPrice(price: number | undefined) {
		if (price === undefined) return 'No disponible';

		return new Intl.NumberFormat('es-CL', {
			style: 'currency',
			currency: 'USD',
			maximumFractionDigits: price < 1 ? 6 : 2,
		}).format(price);
	}

	function formatChange(change: number | undefined) {
		if (change === undefined) return 'Sin datos de 24 h';
		return `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`;
	}

	async function updatePrices() {
		activeRequest?.abort();

		if (selectedCryptos.length === 0) {
			prices = {};
			errorMessage = '';
			lastUpdated = null;
			isUpdating = false;
			return;
		}

		const request = new AbortController();
		activeRequest = request;
		isUpdating = true;
		errorMessage = '';

		const url = new URL(PRICE_URL);
		url.searchParams.set('ids', selectedCryptos.map((crypto) => crypto.id).join(','));
		url.searchParams.set('vs_currencies', 'usd');
		url.searchParams.set('include_24hr_change', 'true');

		try {
			const response = await fetch(url, { signal: request.signal });
			if (!response.ok) {
				throw new Error(`CoinGecko respondió con status ${response.status}`);
			}

			prices = (await response.json()) as Record<string, PriceData>;
			lastUpdated = new Date();
		} catch (error) {
			if (error instanceof DOMException && error.name === 'AbortError') return;
			errorMessage = error instanceof Error ? error.message : 'No fue posible actualizar los precios.';
		} finally {
			if (activeRequest === request) {
				activeRequest = undefined;
				isUpdating = false;
			}
		}
	}

	function handleCryptoChanged(event: Event) {
		eventSelection = (event as CustomEvent<CryptoSelectionItem[]>).detail;
		void updatePrices();
	}

	onMount(() => {
		window.addEventListener(CRYPTO_CHANGED_EVENT, handleCryptoChanged);
		eventSelection = getLatestCryptoSelection();

		void updatePrices();
		intervalId = setInterval(() => void updatePrices(), POLLING_INTERVAL_MS);
	});

	onDestroy(() => {
		if (intervalId !== undefined) clearInterval(intervalId);
		activeRequest?.abort();

		if (typeof window !== 'undefined') {
			window.removeEventListener(CRYPTO_CHANGED_EVENT, handleCryptoChanged);
		}
	});
</script>

<section class="rounded-xl border border-border bg-surface-raised p-5 sm:p-6" aria-labelledby="live-prices-heading">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
		<div>
			<p class="text-xs font-semibold uppercase tracking-widest text-us-blue">Isla Svelte</p>
			<h2 id="live-prices-heading" class="mt-1 text-2xl font-bold text-white">Precios en tiempo real</h2>
			<p class="mt-1 text-sm text-slate-400">Valores en USD consultados cada cinco segundos.</p>
		</div>

		<div class="text-sm" aria-live="polite">
			{#if isUpdating}
				<span class="inline-flex items-center gap-2 font-medium text-mx-green">
					<span class="h-2 w-2 animate-pulse rounded-full bg-mx-green" aria-hidden="true"></span>
					Actualizando…
				</span>
			{:else if lastUpdated}
				<span class="text-slate-400">Actualizado a las {lastUpdated.toLocaleTimeString('es-CL')}</span>
			{:else}
				<span class="text-slate-500">Esperando actualización</span>
			{/if}
		</div>
	</div>

	{#if errorMessage}
		<p class="mt-5 rounded-lg border border-ca-red/40 bg-ca-red/10 px-4 py-3 text-sm text-red-200" role="alert">
			{errorMessage}. Se volverá a intentar automáticamente.
		</p>
	{/if}

	{#if selectedCryptos.length > 0}
		<ul class="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
			{#each selectedCryptos as crypto (crypto.id)}
				<li class="rounded-lg border border-border bg-surface p-4">
					<div class="flex items-center gap-3">
						<img src={crypto.image} alt="Logo de {crypto.name}" width="40" height="40" class="h-10 w-10 rounded-full" />
						<div class="min-w-0">
							<h3 class="truncate font-semibold text-white">{crypto.name}</h3>
							<p class="text-xs uppercase tracking-wider text-slate-400">{crypto.symbol}</p>
						</div>
					</div>

					<p class="mt-4 text-2xl font-bold tabular-nums text-white">{formatPrice(prices[crypto.id]?.usd)}</p>
					<p
						class:text-mx-green={(prices[crypto.id]?.usd_24h_change ?? 0) >= 0}
						class:text-ca-red={(prices[crypto.id]?.usd_24h_change ?? 0) < 0}
						class="mt-1 text-sm font-medium tabular-nums"
					>
						{formatChange(prices[crypto.id]?.usd_24h_change)}
					</p>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="mt-6 rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-slate-400">
			Selecciona al menos una criptomoneda en el panel para consultar su precio.
		</p>
	{/if}
</section>
