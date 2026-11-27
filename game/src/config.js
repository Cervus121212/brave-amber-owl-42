// Turkey Run: The Great Thanksgiving Escape — tuning constants, one place.
// Distances in metres; the world scrolls in pixels (PX_PER_M = 12).
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 260;
export const PX_PER_M = 12;

export const GRAVITY = 2300;
export const JUMP_VEL = -1150;
export const SLIDE_TIME = 0.55;
export const DASH_TIME = 0.35;
export const DASH_COOLDOWN = 2.5;
export const DASH_SPEED = 420;

export const BASE_SPEED = 340;
export const SPEED_PER_100M = 12;
export const MAX_SPEED = 640;

export const ESCAPE_DISTANCE = 1500;
export const STAGE_EDGES = [0, 500, 1000, 1500];
export const STAGE_NAMES = ['Farmyard', 'Barn', 'Kitchen'];
export const STAGE_SUBS = [
  'Dodge the fences — the farmer is right behind you!',
  'Knives fall from the rafters — watch the shadows!',
  'The oven is lit. Run for the forest gate!',
];

export const LIVES = 3;
export const FARMER_START_GAP = 26;
export const FARMER_CATCH_GAP = 0;
export const FARMER_HIT_CLOSE = 8;
export const FARMER_STUMBLE_CLOSE = 5;
export const FARMER_HIDE_RESET = 30;
export const CORN_FARMER_PUSH = 0.6;
export const DASH_FARMER_PUSH = 4;

export const SCORE_PER_M = 10;
export const SCORE_CORN = 25;
export const SCORE_FEATHER = 250;
export const SCORE_DASH_BONUS = 15;
export const ESCAPE_TIME_BONUS = 5000;

export const BEST_KEY = 'turkey-run-best';
export const STEP = 1 / 60;
