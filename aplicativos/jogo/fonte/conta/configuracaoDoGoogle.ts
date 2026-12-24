/**
 * @file ID do cliente do login com Google. É público por natureza: aparece no endereço do Google.
 * A chave secreta do cliente nunca entra aqui nem em nenhum arquivo do jogo; este fluxo não precisa dela.
 */
export const ID_DO_CLIENTE_GOOGLE: string = import.meta.env.VITE_GOOGLE_CLIENT_ID
  || '603616364507-mfebf79u702g9j9oc630jukmtibbjgnr.apps.googleusercontent.com'
