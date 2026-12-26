/** @file Nomes de todos os destinos, abas e telas internas para onde o jogo pode navegar. */
export type DestinoPrincipal = "personagem" | "atividades" | "cartas" | "aventura" | "cidade" | "configuracoes";
export type AbaDoPersonagem =
  | "visaoGeral"
  | "atributos"
  | "tecnicas"
  | "inventario"
  | "prestigio"
  | "conquistas";
export type TelaDeAventura = "visaoGeral" | "servico" | "masmorra" | "grupo";
export type TelaDaCidade =
  | "visaoGeral"
  | "taverna"
  | "mercado"
  | "banco"
  | "codice"
  | "reconstrucao"
  | "pedidos";
export type PainelRapidoAtivo = "jornada" | "inventario" | "trabalhos" | null;

