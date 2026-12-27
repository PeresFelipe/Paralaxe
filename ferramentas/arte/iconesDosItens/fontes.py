"""Peças prontas aproveitadas de pacotes CC0: identificador no jogo -> arquivo na fonte."""

CRAWL_URL, CRAWL_PASTA = 'https://github.com/crawl/tiles', 'releases/Nov-2015/item'
CRAWL = {
    'arma.p1.reforco-sobrenatural': 'weapon/long_sword3', 'arma.p1.vinculacao': 'weapon/artefact/urand_gyre', 'arma.p1.conducao': 'weapon/artefact/urand_arc_blade',
    'arma.p1.tempera-reativa': 'weapon/falchion3', 'arma.p1.estrutura-hibrida': 'weapon/double_sword2', 'arma.p1.forja-espiritual': 'weapon/artefact/urand_plutonium',
    'arma.p1.obra-prima-sobrenatural': 'weapon/greatsword3',
    'arma.p2.forja-de-campanha': 'weapon/greatsword1', 'arma.p2.reforco-militar': 'weapon/hand_axe2', 'arma.p2.tempera-de-cinzas': 'weapon/artefact/urand_doom_knight',
    'arma.p2.construcao-de-juramento': 'weapon/artefact/spwpn_sword_of_power', 'arma.p2.lamina-de-ferida': 'weapon/artefact/urand_bloodbane',
    'arma.p2.reconstrucao-antiga': 'weapon/scimitar1', 'arma.p2.obra-prima-de-guerra': 'weapon/artefact/urand_axe_of_woe',
    'arma.p3.forja-ancestral': 'weapon/artefact/spwpn_sword_of_zonguldrok', 'arma.p3.obra-sagrada': 'weapon/artefact/urand_jihad', 'arma.p3.precisao-absoluta': 'weapon/rapier3',
    'arma.p3.forja-magistral': 'weapon/artefact/urand_arga', 'arma.p3.obra-hibrida-superior': 'weapon/triple_sword3', 'arma.p3.forja-de-lenda': 'weapon/artefact/urand_flaming_death',
    'arma.p3.obra-prima-absoluta': 'weapon/artefact/spwpn_sword_of_cerebov',
    'arma.p1.cajado-oiche': 'staff/staff00', 'arma.p1.cajado-siorai': 'staff/staff05', 'arma.p2.cajado-dun': 'staff/staff08', 'arma.p2.cajado-seanchas': 'staff/staff06',
    'arma.p3.cajado-eo-mugna': 'staff/staff03', 'arma.p3.cajado-craeb-uisnig': 'weapon/artefact/spwpn_staff_of_dispater',
    'arma.p1.maca-gealach': 'weapon/mace3', 'arma.p1.maca-realta': 'weapon/morningstar2', 'arma.p2.maca-luaith': 'weapon/eveningstar1', 'arma.p2.maca-cogadh': 'weapon/eveningstar3',
    'arma.p3.maca-nuada': 'weapon/artefact/urand_undeadhunter', 'arma.p3.maca-dagda': 'weapon/giant_spiked_club3',
    'arma.viga-do-vigia': 'weapon/giant_spiked_club', 'escudo.da-passagem': 'armour/shields/large_shield2', 'reliquia.selo-de-dun-liath': 'amulet/celtic_yellow',
    'arma.vigia-lanca': 'weapon/spear2', 'arma.bastiao-maca': 'weapon/mace_large2', 'arma.grianchloch-maca': 'weapon/artefact/urand_eos', 'arma.grianchloch-espada': 'weapon/triple_sword2', 'armadura.fundicao-pesada-peitoral': 'armour/plate1', 'armadura.acolito-vestes': 'armour/robe2',
    'caminho.adaga-viscosa': 'weapon/artefact/urand_spriggans_knife', 'caminho.lamina-de-geada': 'weapon/artefact/urand_chilly_death', 'caminho.cetro-do-rei': 'staff/staff01',
    'caminho.cajado-de-brasa': 'weapon/artefact/urand_firestarter', 'caminho.espada-do-dragao': 'weapon/artefact/urand_morg', 'caminho.punhal-do-duende': 'weapon/short_sword3',
    'arma.mare-espada': 'weapon/artefact/urand_cutlass', 'arma.mare-arco': 'weapon/artefact/urand_storm_bow', 'arma.mare-cajado': 'weapon/artefact/urand_elemental',
    'arma.mare-maca': 'weapon/artefact/spwpn_wucad_mu', 'arma.mare-adaga': 'weapon/short_sword2', 'arma.mare-lanca': 'weapon/artefact/urand_crystal_spear',
    'armadura.copista-capuz': 'armour/headgear/hat1', 'armadura.copista-luvas': 'armour/glove2', 'armadura.copista-botas': 'armour/boots4_green', 'armadura.copista-habito': 'armour/robe_ego2',
    'escudo.da-comporta': 'armour/shields/lshield_louise',
    'armadura.stan-bracadeiras-rebitadas': 'armour/glove4', 'item.dun-liath.registro-arquivo': 'book/metal_blue', 'item.guarnicao-suprimento-registroDeDados': 'book/manual1',
}
# Técnicas: a moldura escura da fonte fica, porque separa a técnica de um item.
CRAWL_PASTA_DAS_TECNICAS = 'releases/Nov-2015/gui/spells'
CRAWL_TECNICAS = {
    'forca-golpe': 'berserker_rage', 'arcano-pulso': 'iskenderuns_mystic_blast', 'preciso-disparo': 'portal_projectile', 'restauradora-prece': 'regeneration',
    'oportuno-golpe': 'sure_blade', 'abertura': 'infusion', 'calculado-ataque': 'stone_arrow', 'arcano-faisca': 'magic_dart', 'fe-barreira': 'condensation_shield',
    'recuo': 'swiftness', 'folego-de-combate': 'airstrike', 'instintiva-guarda': 'ozocubus_armour', 'corte-profundo': 'sublimation_of_blood',
    'golpe-envenenado': 'venom_bolt', 'pancada-surda': 'iron_shot', 'lanca-de-fogo': 'bolt_of_fire', 'sopro-de-geada': 'freezing_cloud',
    'clarao-sagrado': 'lees_rapid_deconstruction', 'lamina-em-chamas': 'spectral_weapon', 'respiro-da-mente': 'ensorcelled_hibernation',
}
PSY_URL, PSY_PASTA = 'https://github.com/psy88620/game-assets', 'packs/icons'
PSY = {
    'armadura.iarann-couraca': 'armor/steel_chestplate', 'armadura.guarnicao-luvas': 'armor/iron_gauntlets', 'item.equipamento.airgead-anel': 'armor/silver_ring', 'escudo.vigia-escudo': 'armor/tower_shield', 'armadura.guarnicao-botas': 'armor/steel_boots',
    'item.espolio.pena': 'magic/quill', 'item.espolio.couro': 'materials/leather_hide', 'item.espolio.goma': '../objects/decals/goo', 'item.espolio.osso': 'materials/bone', 'item.espolio.trapo': 'materials/cloth', 'item.espolio.rubi': 'materials/ruby',
    'caminho.colar-de-presas': 'armor/tooth_necklace', 'caminho.coroa-viscosa': 'armor/gold_crown', 'caminho.manto-do-rei': 'armor/red_cloak', 'caminho.anel-de-brasa': 'armor/ruby_ring',
    'ferramenta.mineracao.picareta': 'tools/pickaxe', 'ferramenta.lenhador.machado-corte': 'tools/axe', 'ferramenta.pesca.equipamento-pesca': 'tools/fishing_rod',
}
# Tela de retorno: arquivo no jogo -> arquivo na fonte; quem termina em _ tem quatro quadros, unidos numa tira.
PSY_RETORNO = {
    'ampulheta': 'packs/ui/hud/hourglass', 'aviso': 'packs/ui/hud/alert_bubble', 'experiencia': 'packs/icons/magic/star_fragment',
    'bau': 'packs/objects/chest_gold/chest_gold_', 'bandeira': 'packs/objects/banner/banner_', 'subida': 'packs/effects/level_up/level_up_',
}
