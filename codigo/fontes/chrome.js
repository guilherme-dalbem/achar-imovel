// No Android, o endereço da OLX e do Facebook pode abrir no aplicativo deles, que às vezes ignora os filtros.
// Este link pede para abrir no Chrome; se o celular não tiver o Chrome, abre no navegador que houver.
export const noChrome = (url) => `intent://${url.replace(/^https:\/\//, "")}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end`;
