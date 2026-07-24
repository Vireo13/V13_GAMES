// ---------- Pokémon Data, Items, & Stat Scaling Engine ----------

const ItemDB = {
  1: { id: 1, name: 'POKEBALL', price: 200, desc: 'Catches wild Pokemon.' },
  2: { id: 2, name: 'POTION', price: 300, desc: 'Heals 20 HP.' }
};

const PokemonDB = {
  1: {
    id: 1,
    name: 'PIKACHU',
    type: 'Electric',
    baseHp: 35,
    baseAttack: 55,
    baseDefense: 40,
    baseSpeed: 90,
    catchRate: 190,
    movesByLevel: [
      { lvl: 1, move: { name: 'THUNDERSHOCK', power: 40, type: 'Electric' } },
      { lvl: 1, move: { name: 'TACKLE', power: 35, type: 'Normal' } },
      { lvl: 8, move: { name: 'QUICK ATTACK', power: 40, type: 'Normal' } }
    ],
    sprite: [
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,'black','black',0,0,0,0,0,0,'black','black',0,0,0],
      [0,0,0,'black','sandYellow',0,0,0,0,0,0,'sandYellow','black',0,0,0],
      [0,0,0,0,'sandYellow','sandYellow',0,0,0,0,'sandYellow','sandYellow',0,0,0,0],
      [0,0,0,0,'sandYellow','sandYellow','sandYellow','sandYellow','sandYellow','sandYellow','sandYellow','sandYellow',0,0,0,0],
      [0,0,0,'sandYellow','black','sandYellow','sandYellow','sandYellow','sandYellow','black','sandYellow','sandYellow',0,0,0],
      [0,0,0,'sandYellow','sandYellow','sandYellow','sandYellow','sandYellow','sandYellow','sandYellow','sandYellow','sandYellow',0,0,0],
      [0,0,0,'red','sandYellow','sandYellow','black','black','sandYellow','sandYellow','red',0,0,0,0],
      [0,0,0,0,'sandYellow','sandYellow','sandYellow','sandYellow','sandYellow','sandYellow',0,0,0,0,0],
      [0,0,0,0,'sandYellow','sandYellow','sandYellow','sandYellow','sandYellow','sandYellow',0,0,0,0,0],
      [0,0,0,'black','sandYellow','sandYellow','sandYellow','sandYellow','sandYellow','sandYellow','black',0,0,0,0],
      [0,0,'black','brown','sandYellow','sandYellow','sandYellow','sandYellow','sandYellow','sandYellow','brown','black',0,0,0]
    ]
  },
  2: {
    id: 2,
    name: 'CHARMANDER',
    type: 'Fire',
    baseHp: 39,
    baseAttack: 52,
    baseDefense: 43,
    baseSpeed: 65,
    catchRate: 120,
    movesByLevel: [
      { lvl: 1, move: { name: 'SCRATCH', power: 40, type: 'Normal' } },
      { lvl: 4, move: { name: 'EMBER', power: 40, type: 'Fire' } }
    ],
    sprite: [
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,'brown','brown','brown','brown',0,0,0,0,0,0,0],
      [0,0,0,0,'brown','brown','brown','brown','brown','brown',0,0,0,0,0,0],
      [0,0,0,0,'brown','black','brown','brown','black','brown',0,0,0,0,0,0],
      [0,0,0,0,'brown','brown','brown','brown','brown','brown',0,0,0,0,0,0],
      [0,0,0,0,0,'brown','sandYellow','sandYellow','brown',0,0,0,0,0,0,0],
      [0,0,0,0,'brown','brown','sandYellow','sandYellow','brown','brown',0,0,0,0,0,0],
      [0,0,0,'brown','brown','brown','sandYellow','sandYellow','brown','brown','brown',0,0,0,0],
      [0,0,0,'brown','brown','brown','brown','brown','brown','brown','brown',0,0,0,0],
      [0,0,0,0,'brown','brown','brown','brown','brown','brown',0,0,0,0,0,0],
      [0,0,0,0,0,'brown','brown','brown','brown',0,0,'red','red',0,0,0]
    ]
  },
  3: {
    id: 3,
    name: 'BULBASAUR',
    type: 'Grass',
    baseHp: 45,
    baseAttack: 49,
    baseDefense: 49,
    baseSpeed: 45,
    catchRate: 150,
    movesByLevel: [
      { lvl: 1, move: { name: 'TACKLE', power: 35, type: 'Normal' } },
      { lvl: 3, move: { name: 'VINE WHIP', power: 45, type: 'Grass' } }
    ],
    sprite: [
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,'darkGreen','darkGreen',0,0,0,0,0,0,0,0],
      [0,0,0,0,0,'darkGreen','darkGreen','darkGreen','darkGreen',0,0,0,0,0,0,0],
      [0,0,0,0,'waterBlue','waterBlue','waterBlue','waterBlue','waterBlue','waterBlue',0,0,0,0,0,0],
      [0,0,0,'waterBlue','waterBlue','black','waterBlue','waterBlue','black','waterBlue','waterBlue',0,0,0,0,0],
      [0,0,0,'waterBlue','waterBlue','waterBlue','waterBlue','waterBlue','waterBlue','waterBlue','waterBlue',0,0,0,0,0]
    ]
  },
  7: {
    id: 7,
    name: 'SQUIRTLE',
    type: 'Water',
    baseHp: 44,
    baseAttack: 48,
    baseDefense: 65,
    baseSpeed: 43,
    catchRate: 145,
    movesByLevel: [
      { lvl: 1, move: { name: 'TACKLE', power: 35, type: 'Normal' } },
      { lvl: 4, move: { name: 'WATER GUN', power: 40, type: 'Water' } }
    ],
    sprite: [
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,'waterBlue','waterBlue','waterBlue','waterBlue',0,0,0,0,0,0,0],
      [0,0,0,0,'waterBlue','waterBlue','waterBlue','waterBlue','waterBlue','waterBlue',0,0,0,0,0,0],
      [0,0,0,0,'waterBlue','black','waterBlue','waterBlue','black','waterBlue',0,0,0,0,0,0],
      [0,0,0,0,'waterBlue','waterBlue','waterBlue','waterBlue','waterBlue','waterBlue',0,0,0,0,0,0],
      [0,0,0,0,0,'brown','sandYellow','sandYellow','brown',0,0,0,0,0,0,0],
      [0,0,0,0,'brown','brown','sandYellow','sandYellow','brown','brown',0,0,0,0,0,0],
      [0,0,0,'brown','brown','brown','sandYellow','sandYellow','brown','brown','brown',0,0,0,0],
      [0,0,0,'waterBlue','waterBlue','waterBlue','waterBlue','waterBlue','waterBlue','waterBlue','waterBlue',0,0,0,0]
    ]
  }
};

// Calculate Stat Scaling by Level
function createPokemonInstance(id, level = 5) {
  const base = PokemonDB[id];
  const hp = Math.floor(((2 * base.baseHp * level) / 100) + level + 10);
  const atk = Math.floor(((2 * base.baseAttack * level) / 100) + 5);
  const def = Math.floor(((2 * base.baseDefense * level) / 100) + 5);
  const spd = Math.floor(((2 * base.baseSpeed * level) / 100) + 5);

  // Determine starting moves up to current level
  const moves = base.movesByLevel
    .filter(m => m.lvl <= level)
    .map(m => m.move);

  return {
    ...base,
    level,
    maxHp: hp,
    currentHp: hp,
    attack: atk,
    defense: def,
    speed: spd,
    moves: moves.length > 0 ? moves : [base.movesByLevel[0].move],
    exp: 0
  };
}