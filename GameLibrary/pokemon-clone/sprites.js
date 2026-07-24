// ---------- Core Visual Assets & Remastered Sprites ----------

const PixelArt = {
  palette: {
    transparent: null,
    black: '#0f380f',
    darkGreen: '#306230',
    lightGreen: '#8bac0f',
    white: '#9bbc0f',
    red: '#d01010',
    darkRed: '#800000',
    blue: '#1050d0',
    waterBlue: '#3080e0',
    sandYellow: '#e0c060',
    skin: '#f8b888',
    brown: '#804010',
    purple: '#703898',
    pink: '#f85888',
    gray: '#707070',
    darkGray: '#404040',
    carpetRed: '#a01020'
  },

  drawPixelMatrix(ctx, matrix, x, y, pixelSize) {
    if (!matrix) return;
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        const colorKey = matrix[r][c];
        if (colorKey && this.palette[colorKey]) {
          ctx.fillStyle = this.palette[colorKey];
          ctx.fillRect(x + c * pixelSize, y + r * pixelSize, pixelSize, pixelSize);
        }
      }
    }
  },

  // ── REMASTERED LEGENDARY MEWTWO ART (32x32) ──
  mewtwoTitleArt: [
    [0,0,0,0,0,0,0,0,0,0,0,0,'black','black','black','black','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,'black','white','white','white','white','white','white','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,'black','white','white','white','white','white','white','white','white','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,'black','white','purple','black','white','white','purple','black','white','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,'black','white','white','white','white','white','white','white','white','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,'black','white','white','black','black','white','white','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,'black','white','white','white','white','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,'black','white','purple','purple','white','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,'black','black','white','purple','purple','purple','white','black','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,'black','purple','purple','black','white','white','white','white','black','purple','purple','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,'black','purple','purple','purple','black','black','black','black','black','purple','purple','purple','black',0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,'black','purple','purple','purple','purple','purple','purple','purple','purple','purple','purple','purple','purple','purple','black',0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,'black','purple','purple','purple','purple','purple','purple','purple','purple','purple','purple','purple','purple','purple','black',0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,'black','purple','purple','purple','purple','purple','purple','purple','purple','purple','purple','purple','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,'black','black','purple','purple','purple','purple','purple','purple','purple','purple','black','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,'black','white','white','white','white','white','white','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,'black','white','white','white','white','white','white','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,'black','white','white','white','white','white','white','white','white','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,'black','white','white','black','black','black','black','white','white','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,'black','white','black',0,0,0,0,'black','white','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,'black','black',0,0,0,0,0,0,'black','black',0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  ],

  // ── PLAYER SPRITES ──
  player: {
    down: [
      [0,0,0,0,0,'red','red','red','red','red','red',0,0,0,0,0],
      [0,0,0,0,'red','red','red','red','red','red','red','red',0,0,0,0],
      [0,0,0,0,'black','black','black','black','black','black',0,0,0,0,0,0],
      [0,0,0,'skin','skin','skin','skin','skin','skin','skin','skin',0,0,0,0,0],
      [0,0,0,'skin','black','skin','skin','black','skin','skin',0,0,0,0,0],
      [0,0,0,'skin','skin','skin','skin','skin','skin','skin',0,0,0,0,0],
      [0,0,0,0,'skin','skin','red','red','skin','skin',0,0,0,0,0,0],
      [0,0,0,'blue','blue','red','red','red','red','blue','blue',0,0,0,0],
      [0,0,'blue','blue','blue','red','red','red','red','blue','blue','blue',0,0,0],
      [0,0,'blue','blue','blue','blue','blue','blue','blue','blue','blue','blue',0,0,0],
      [0,0,0,'skin','blue','blue','blue','blue','blue','blue','skin',0,0,0,0],
      [0,0,0,0,0,'blue','blue','blue','blue','blue',0,0,0,0,0,0],
      [0,0,0,0,'black','black',0,0,'black','black',0,0,0,0,0,0],
      [0,0,0,0,'black','black',0,0,'black','black',0,0,0,0,0,0],
      [0,0,0,0,'brown','brown',0,0,'brown','brown',0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
    ],
    up: [
      [0,0,0,0,0,'black','black','black','black','black','black',0,0,0,0,0],
      [0,0,0,0,'black','black','black','black','black','black','black','black',0,0,0,0],
      [0,0,0,0,'black','black','black','black','black','black','black','black',0,0,0,0],
      [0,0,0,0,'black','black','black','black','black','black','black','black',0,0,0,0],
      [0,0,0,0,0,'black','black','black','black','black','black',0,0,0,0,0],
      [0,0,0,0,0,'skin','skin','skin','skin','skin','skin',0,0,0,0,0],
      [0,0,0,0,0,'red','red','red','red','red','red',0,0,0,0,0],
      [0,0,0,'red','red','red','red','red','red','red','red','red','red',0,0],
      [0,0,'red','red','red','red','red','red','red','red','red','red','red','red',0],
      [0,0,'blue','blue','blue','blue','blue','blue','blue','blue','blue','blue',0,0,0],
      [0,0,0,'skin','blue','blue','blue','blue','blue','blue','skin',0,0,0,0],
      [0,0,0,0,0,'blue','blue','blue','blue','blue',0,0,0,0,0,0],
      [0,0,0,0,'black','black',0,0,'black','black',0,0,0,0,0,0],
      [0,0,0,0,'black','black',0,0,'black','black',0,0,0,0,0,0],
      [0,0,0,0,'brown','brown',0,0,'brown','brown',0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
    ],
    left: [
      [0,0,0,0,0,'red','red','red','red','red',0,0,0,0,0,0],
      [0,0,0,0,'red','red','red','red','red','red','red',0,0,0,0,0],
      [0,0,0,0,'black','black','black','black','black',0,0,0,0,0,0,0],
      [0,0,0,'skin','skin','skin','skin','skin','skin',0,0,0,0,0,0,0],
      [0,0,0,'black','skin','skin','skin','skin',0,0,0,0,0,0,0,0],
      [0,0,0,'skin','skin','skin','skin','skin',0,0,0,0,0,0,0,0],
      [0,0,0,0,'red','red','red','skin',0,0,0,0,0,0,0,0],
      [0,0,0,'blue','red','red','red','red','blue',0,0,0,0,0,0,0],
      [0,0,'blue','blue','red','red','red','red','blue','blue',0,0,0,0,0,0],
      [0,0,'blue','blue','blue','blue','blue','blue','blue','blue',0,0,0,0,0,0],
      [0,0,0,'skin','blue','blue','blue','blue','skin',0,0,0,0,0,0,0],
      [0,0,0,0,0,'blue','blue','blue',0,0,0,0,0,0,0,0],
      [0,0,0,0,'black','black','black',0,0,0,0,0,0,0,0,0],
      [0,0,0,0,'black','black','black',0,0,0,0,0,0,0,0,0],
      [0,0,0,0,'brown','brown','brown',0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
    ],
    right: [
      [0,0,0,0,0,0,'red','red','red','red','red',0,0,0,0,0],
      [0,0,0,0,0,'red','red','red','red','red','red','red',0,0,0,0],
      [0,0,0,0,0,0,'black','black','black','black','black',0,0,0,0,0],
      [0,0,0,0,0,0,'skin','skin','skin','skin','skin','skin',0,0,0,0],
      [0,0,0,0,0,0,0,'skin','skin','skin','skin','black',0,0,0,0],
      [0,0,0,0,0,0,0,'skin','skin','skin','skin','skin',0,0,0,0],
      [0,0,0,0,0,0,0,'skin','red','red','red',0,0,0,0,0],
      [0,0,0,0,0,0,'blue','red','red','red','red','blue',0,0,0,0],
      [0,0,0,0,0,0,'blue','blue','red','red','red','red','blue','blue',0,0],
      [0,0,0,0,0,0,'blue','blue','blue','blue','blue','blue','blue','blue',0,0],
      [0,0,0,0,0,0,0,'skin','blue','blue','blue','blue','skin',0,0,0],
      [0,0,0,0,0,0,0,0,'blue','blue','blue',0,0,0,0,0],
      [0,0,0,0,0,0,0,0,'black','black','black',0,0,0,0,0],
      [0,0,0,0,0,0,0,0,'black','black','black',0,0,0,0,0],
      [0,0,0,0,0,0,0,0,'brown','brown','brown',0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
    ]
  },

  // ── NPCs ──
  npcNurse: [
    [0,0,0,0,0,'pink','pink','pink','pink','pink','pink',0,0,0,0,0],
    [0,0,0,0,'pink','white','white','white','white','white','pink',0,0,0,0,0],
    [0,0,0,0,'pink','white','red','red','white','white','pink',0,0,0,0,0],
    [0,0,0,'skin','skin','skin','skin','skin','skin','skin','skin',0,0,0,0,0],
    [0,0,0,'skin','black','skin','skin','black','skin','skin',0,0,0,0,0],
    [0,0,0,'skin','skin','skin','pink','skin','skin','skin',0,0,0,0,0],
    [0,0,0,0,'white','white','white','white','white','white',0,0,0,0,0,0],
    [0,0,0,'white','white','white','white','white','white','white','white',0,0,0,0],
    [0,0,0,'white','white','white','white','white','white','white','white',0,0,0,0],
    [0,0,0,0,'white','white','white','white','white','white',0,0,0,0,0,0]
  ],
  trainerBoy: [
    [0,0,0,0,0,'blue','blue','blue','blue','blue',0,0,0,0,0,0],
    [0,0,0,0,'blue','blue','blue','blue','blue','blue',0,0,0,0,0,0],
    [0,0,0,0,'black','black','black','black','black','black',0,0,0,0,0,0],
    [0,0,0,'skin','skin','skin','skin','skin','skin','skin','skin',0,0,0,0,0],
    [0,0,0,'skin','black','skin','skin','black','skin','skin',0,0,0,0,0],
    [0,0,0,0,'black','black','black','black','black','black',0,0,0,0,0,0],
    [0,0,0,'gray','gray','gray','gray','gray','gray','gray','gray',0,0,0,0],
    [0,0,0,'gray','gray','gray','gray','gray','gray','gray','gray',0,0,0,0],
    [0,0,0,0,'black','black',0,0,'black','black',0,0,0,0,0,0]
  ],

  // ── DETAILED MAP & INTERIOR TILES ──
  tiles: {
    grass: [
      ['lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen'],
      ['lightGreen','darkGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','darkGreen','lightGreen','lightGreen','lightGreen','lightGreen'],
      ['lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen'],
      ['lightGreen','lightGreen','lightGreen','lightGreen','darkGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen'],
      ['lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen'],
      ['lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','darkGreen','lightGreen','lightGreen'],
      ['lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen'],
      ['lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen'],
      ['lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen'],
      ['lightGreen','darkGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','darkGreen','lightGreen','lightGreen','lightGreen','lightGreen'],
      ['lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen'],
      ['lightGreen','lightGreen','lightGreen','lightGreen','darkGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen'],
      ['lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen'],
      ['lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','darkGreen','lightGreen','lightGreen'],
      ['lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen'],
      ['lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen','lightGreen']
    ],
    tallGrass: [
      ['darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen'],
      ['darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen'],
      ['black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen'],
      ['darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black'],
      ['darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen'],
      ['darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen'],
      ['black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen'],
      ['darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black'],
      ['darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen'],
      ['darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen'],
      ['black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen'],
      ['darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black'],
      ['darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen','darkGreen','lightGreen'],
      ['darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen'],
      ['black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen'],
      ['darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black','darkGreen','black']
    ],
    path: Array(16).fill(Array(16).fill('sandYellow')),
    tree: [
      ['darkGreen','darkGreen','darkGreen','darkGreen','black','black','black','black','black','black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen'],
      ['darkGreen','darkGreen','black','black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','black','black','darkGreen','darkGreen','darkGreen','darkGreen'],
      ['darkGreen','black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','black','darkGreen','darkGreen','darkGreen'],
      ['black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','black','darkGreen','darkGreen'],
      ['black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','black','darkGreen','darkGreen'],
      ['black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','black','darkGreen','darkGreen'],
      ['darkGreen','black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','black','darkGreen','darkGreen','darkGreen'],
      ['darkGreen','darkGreen','black','black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','black','black','darkGreen','darkGreen','darkGreen','darkGreen'],
      ['darkGreen','darkGreen','darkGreen','darkGreen','black','black','brown','brown','black','black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen'],
      ['darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','black','brown','brown','black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen'],
      ['darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','black','brown','brown','black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen'],
      ['darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','black','brown','brown','black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen'],
      ['darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','black','brown','brown','black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen'],
      ['darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','black','brown','brown','black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen'],
      ['darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','black','brown','brown','black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen'],
      ['darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','black','black','black','black','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen','darkGreen']
    ],
    water: Array(16).fill(Array(16).fill('waterBlue')),

    // Interior floor & counters
    floorTile: Array(16).fill(Array(16).fill('white')),
    carpetTile: Array(16).fill(Array(16).fill('carpetRed')),
    counterTile: Array(16).fill(Array(16).fill('brown')),
    pcStationTile: [
      ['darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray'],
      ['darkGray','blue','blue','blue','blue','blue','blue','blue','blue','blue','blue','blue','blue','blue','darkGray','darkGray'],
      ['darkGray','blue','white','white','blue','blue','blue','blue','blue','blue','blue','white','white','blue','darkGray','darkGray'],
      ['darkGray','blue','white','white','blue','blue','blue','blue','blue','blue','blue','white','white','blue','darkGray','darkGray'],
      ['darkGray','blue','blue','blue','blue','blue','blue','blue','blue','blue','blue','blue','blue','blue','darkGray','darkGray'],
      ['darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray','darkGray'],
      ['gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray'],
      ['gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray'],
      ['gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray'],
      ['gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray'],
      ['gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray'],
      ['gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray'],
      ['gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray'],
      ['gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray'],
      ['gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray'],
      ['gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray','gray']
    ],

    // Multi-tile Pokémon Center Overworld Sprites (2x2)
    centerTopLeft: [
      ['red','red','red','red','red','red','red','red','red','red','red','red','red','red','red','red'],
      ['red','red','red','red','red','red','red','red','red','red','red','red','red','red','red','red'],
      ['red','red','white','white','white','red','red','red','red','red','red','red','red','red','red','red'],
      ['red','red','white','red','white','red','red','red','red','red','red','red','red','red','red','red'],
      ['red','red','white','white','white','red','red','red','red','red','red','red','red','red','red','red'],
      ['red','red','red','red','red','red','red','red','red','red','red','red','red','red','red','red'],
      ['white','white','white','white','white','white','white','white','white','white','white','white','white','white','white','white'],
      ['white','white','white','white','white','white','white','white','white','white','white','white','white','white','white','white']
    ],
    centerTopRight: [
      ['red','red','red','red','red','red','red','red','red','red','red','red','red','red','red','red'],
      ['red','red','red','red','red','red','red','red','red','red','red','red','red','red','red','red'],
      ['red','red','red','red','red','red','red','red','red','red','white','white','white','red','red','red'],
      ['red','red','red','red','red','red','red','red','red','red','white','red','white','red','red','red'],
      ['red','red','red','red','red','red','red','red','red','red','white','white','white','red','red','red'],
      ['red','red','red','red','red','red','red','red','red','red','red','red','red','red','red','red'],
      ['white','white','white','white','white','white','white','white','white','white','white','white','white','white','white','white'],
      ['white','white','white','white','white','white','white','white','white','white','white','white','white','white','white','white']
    ],
    centerBottomLeft: [
      ['white','white','white','white','white','white','white','white','white','white','white','white','white','white','white','white'],
      ['white','blue','blue','white','white','white','white','white','white','white','white','white','white','white','white','white'],
      ['white','blue','blue','white','white','white','white','white','white','white','white','white','white','white','white','white'],
      ['white','white','white','white','white','white','white','white','white','white','white','white','white','white','white','white'],
      ['white','white','white','white','white','white','white','white','white','white','white','white','white','white','white','white'],
      ['white','white','white','white','white','white','white','white','white','white','white','white','white','white','white','white'],
      ['white','white','white','white','white','white','white','white','white','white','white','white','white','white','white','white'],
      ['white','white','white','white','white','white','white','white','white','white','white','white','white','white','white','white']
    ],
    centerDoor: [
      ['white','white','white','white','white','white','white','white','white','white','white','white','white','white','white','white'],
      ['white','white','white','white','white','white','white','white','white','white','white','white','blue','blue','white','white'],
      ['white','white','white','white','white','white','white','white','white','white','white','white','blue','blue','white','white'],
      ['white','white','white','white','black','black','black','black','black','black','white','white','white','white','white','white'],
      ['white','white','white','white','black','white','white','white','white','black','white','white','white','white','white','white'],
      ['white','white','white','white','black','white','white','white','white','black','white','white','white','white','white','white'],
      ['white','white','white','white','black','white','white','white','white','black','white','white','white','white','white','white'],
      ['white','white','white','white','black','white','white','white','white','black','white','white','white','white','white','white']
    ]
  }
};