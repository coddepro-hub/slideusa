/* ====================================================================
   SNI Brasil · Apresentação comercial — CONFIGURAÇÃO (edite aqui)
   ==================================================================== */
window.CONFIG = {
  // Cotações (R$ por US$ 1 e por € 1). São atualizadas sozinhas ao abrir a apresentação (AwesomeAPI, cotação do dia);
  // estes valores só valem sem internet e sem nenhuma cotação baixada antes
  usdRate: 5.18,
  eurRate: 5.87,
  usdRateDate: '30/09/2026',

  // Contatos (slide final). Campo vazio = botão escondido.
  contacts: {
    whatsapp: 'https://wa.link/c60f8d',
    instagramSNI: 'https://www.instagram.com/snibrasilconstrutoraitapema/',
    instagramXandao: '', // ex.: 'https://www.instagram.com/usuario/'
  },

  // Gráficos de valorização (um valor por ano, em R$)
  // Para incluir o Mares de Itapema, copie um bloco e preencha anos/valores.
  projects: [
    { name: 'Por do Sol', photo: 'por-do-sol', years: [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026], values: [270e3, 324e3, 388e3, 466e3, 535e3, 616e3, 708e3, 814e3, 950e3] },
    { name: 'Grand Vivare', photo: 'grand-vivare', years: [2021, 2022, 2023, 2024, 2025, 2026], values: [790e3, 948e3, 1137e3, 1365e3, 1638e3, 1965e3] },
    { name: 'Colinas de Itapema', photo: 'colinas-de-itapema', years: [2022, 2023, 2024, 2025, 2026], values: [280e3, 336e3, 534e3, 598e3, 712e3] },
  ],

  // Destaque com slide próprio. Anos a partir de "projectionFrom" aparecem como projeção (tracejado).
  // Foto: img/emp/<photo>.jpg (retrato 3:4); enquanto não existir, aparece "Inserir foto aqui".
  featured: {
    name: 'Mares de Itapema', photo: 'mares-de-itapema', projectionFrom: 2027,
    years: [2023, 2024, 2025, 2026, 2027, 2028],
    values: [370e3, 572e3, 636e3, 710e3, 781e3, 859e3],
  },

  // Portfólio. Fotos em alta: salve em img/emp/<photo>.jpg e ela substitui o recorte provisório.
  // crop = recorte provisório da Apresentação Comercial v3 (x, y, largura, altura em px da página 1920×1080)
  portfolio: [
    { name: 'Noêmia Machado', year: 'Entregue', photo: 'noemia-machado', crop: ['v3-p08', 70, 400, 298, 405] },
    { name: 'Pôr do Sol', year: 'Entregue', photo: 'por-do-sol', crop: ['v3-p08', 443, 400, 298, 405] },
    { name: 'Grand Vivare', year: 'Entregue', photo: 'grand-vivare', crop: ['v3-p08', 815, 400, 298, 405] },
    { name: 'Colinas de Itapema', year: 'Entregue', photo: 'colinas-de-itapema', crop: ['v3-p08', 1187, 400, 298, 405] },
    { name: 'Mares de Itapema', year: 'Dez/28', photo: 'mares-de-itapema', crop: ['v3-p08', 1560, 400, 298, 405] },
    { name: 'Guarapuvu', year: 'Dez/30', photo: 'guarapuvu', crop: ['v3-p09', 175, 425, 300, 410] },
    { name: 'The Wall Street', year: 'Dez/32', photo: 'the-wall-street', crop: ['v3-p09', 573, 425, 300, 410] },
    { name: 'Vivaz', year: 'Em breve', photo: 'vivaz', crop: ['v3-p09', 972, 425, 300, 410] },
    { name: 'Araucária', year: 'Em breve', photo: 'araucaria', crop: ['v3-p09', 1386, 425, 300, 410] },
  ],

  // Pinos do mapa (x/y em % do mapa, calculados do mapa original + OpenStreetMap). label: 'left' | 'bottom' | 'below' (embaixo, para a direita) muda o lado do nome.
  pins: [
    { id: 'teleferico', name: 'Teleférico', cat: 'lazer', icon: 'cable', x: 35.87, y: 9.65, text: 'Lazer · Canto da Praia, Itapema' },
    { id: 'mirante', name: 'Mirante do Encanto', cat: 'lazer', icon: 'eye', x: 32.58, y: 12.12, label: 'left', text: 'Vista da baía · Itapema' },
    { id: 'marina', name: 'Marina Canto da Praia', cat: 'nautica', icon: 'anchor', x: 33.3, y: 17.6, text: 'Complexo náutico para 400 embarcações' },
    { id: 'alargamento', name: 'Alargamento da Meia Praia', cat: 'praia', icon: 'umbrella', x: 30.65, y: 37.6, text: 'Ampliação da faixa de areia · Itapema' },
    { id: 'openmall', name: 'Garden Open Mall', cat: 'compras', icon: 'bag', x: 33.54, y: 45.07, text: 'R$ 100 milhões · 100% energia solar' },
    { id: 'hardrock', name: 'Píer Hard Rock', cat: 'lazer', icon: 'music', x: 41.42, y: 61.46, text: 'Shopping sobre o mar com Hard Rock Cafe' },
    { id: 'ilha', name: 'Ilha de Porto Belo', cat: 'praia', icon: 'palm', x: 59.3, y: 59.56, text: 'Ilha e praias · Porto Belo' },
    { id: 'caixa', name: "Caixa d'Aço", cat: 'nautica', icon: 'wave', x: 67.0, y: 49.56, text: 'Enseada · Porto Belo' },
    { id: 'neymar', name: 'Ecossistema Neymar', cat: 'esporte', icon: 'ball', x: 26.12, y: 75.14, label: 'left', text: 'Megacomplexo esportivo e imobiliário' },
    { id: 'aeronautico', name: 'Condomínio Aeronáutico', cat: 'lazer', icon: 'plane', x: 26.22, y: 82.21, label: 'below', text: 'Condomínio aeronáutico · Porto Belo' },
    { id: 'golf', name: 'Golf Resort', cat: 'esporte', icon: 'flag', x: 22.96, y: 82.86, label: 'left', text: 'Golfe e resort · Porto Belo' },
    { id: 'vivapark', name: 'Viva Park', cat: 'lazer', icon: 'tree', x: 31.95, y: 79.8, text: 'Bairro planejado · Porto Belo' },
  ],
};

// última cotação baixada (fica salva no navegador): substitui os valores acima enquanto a nova não chega
try { Object.assign(window.CONFIG, JSON.parse(localStorage.getItem('sni-rates')) || {}); } catch (e) { /* sem acesso ao armazenamento */ }
