use wasm_bindgen::prelude::*;

const DIR: [(i32, i32); 64] = [
    (256, 0),
    (255, 25),
    (251, 50),
    (245, 74),
    (237, 98),
    (226, 121),
    (213, 142),
    (198, 162),
    (181, 181),
    (162, 198),
    (142, 213),
    (121, 226),
    (98, 237),
    (74, 245),
    (50, 251),
    (25, 255),
    (0, 256),
    (-25, 255),
    (-50, 251),
    (-74, 245),
    (-98, 237),
    (-121, 226),
    (-142, 213),
    (-162, 198),
    (-181, 181),
    (-198, 162),
    (-213, 142),
    (-226, 121),
    (-237, 98),
    (-245, 74),
    (-251, 50),
    (-255, 25),
    (-256, 0),
    (-255, -25),
    (-251, -50),
    (-245, -74),
    (-237, -98),
    (-226, -121),
    (-213, -142),
    (-198, -162),
    (-181, -181),
    (-162, -198),
    (-142, -213),
    (-121, -226),
    (-98, -237),
    (-74, -245),
    (-50, -251),
    (-25, -255),
    (0, -256),
    (25, -255),
    (50, -251),
    (74, -245),
    (98, -237),
    (121, -226),
    (142, -213),
    (162, -198),
    (181, -181),
    (198, -162),
    (213, -142),
    (226, -121),
    (237, -98),
    (245, -74),
    (251, -50),
    (255, -25),
];
const Q: i32 = 256;
const BOSS_X: i32 = 320;
const BOSS_Y: i32 = 126;
const MAX_BULLETS: usize = 384;

struct Bullet {
    x: i32,
    y: i32,
    vx: i32,
    vy: i32,
}

#[wasm_bindgen]
pub struct Arena {
    pattern: u32,
    interval: u32,
    warning: u32,
    speed: i32,
    rays: u32,
    rng: u32,
    tick: u32,
    x: i32,
    y: i32,
    hp: u32,
    boss_hp: u32,
    hits: u32,
    dash: u32,
    cooldown: u32,
    invincible: u32,
    last_input: u32,
    shot: u32,
    wave: u32,
    bullets: Vec<Bullet>,
    positions: Vec<i16>,
}

#[wasm_bindgen]
impl Arena {
    #[wasm_bindgen(constructor)]
    pub fn new(
        pattern: u32,
        interval: u32,
        warning: u32,
        speed: u32,
        rays: u32,
        seed: u32,
    ) -> Arena {
        let gap = interval.clamp(36, 180);
        Arena {
            pattern: pattern.min(2),
            interval: gap,
            warning: warning.clamp(6, gap - 6),
            speed: speed.clamp(60, 190) as i32,
            rays: rays.clamp(3, 16),
            rng: seed,
            tick: 0,
            x: 320 * Q,
            y: 292 * Q,
            hp: 4,
            boss_hp: 45,
            hits: 0,
            dash: 0,
            cooldown: 0,
            invincible: 0,
            last_input: 0,
            shot: 0,
            wave: 0,
            bullets: Vec::with_capacity(MAX_BULLETS),
            positions: Vec::with_capacity(MAX_BULLETS * 2),
        }
    }

    pub fn step(&mut self, input: u32) {
        if self.result() != 0 {
            return;
        }
        self.tick += 1;
        self.cooldown = self.cooldown.saturating_sub(1);
        self.invincible = self.invincible.saturating_sub(1);
        self.dash = self.dash.saturating_sub(1);
        self.shot = self.shot.saturating_sub(1);
        let dx = i32::from(input & 8 != 0) - i32::from(input & 4 != 0);
        let dy = i32::from(input & 2 != 0) - i32::from(input & 1 != 0);
        if input & 32 != 0
            && self.last_input & 32 == 0
            && self.cooldown == 0
            && (dx != 0 || dy != 0)
        {
            self.dash = 9;
            self.cooldown = 48;
            self.invincible = self.invincible.max(10);
        }
        let speed = if self.dash > 0 { 1220 } else { 540 };
        let stride = if dx != 0 && dy != 0 {
            speed * 181 / Q
        } else {
            speed
        };
        self.x = (self.x + dx * stride).clamp(15 * Q, 625 * Q);
        self.y = (self.y + dy * stride).clamp(18 * Q, 342 * Q);
        self.last_input = input;
        if input & 16 != 0 && self.shot == 0 {
            self.shot = 16;
            self.boss_hp -= 1;
        }
        if self.tick % self.interval == 0 {
            self.spawn_wave();
        }
        for bullet in &mut self.bullets {
            bullet.x += bullet.vx;
            bullet.y += bullet.vy;
        }
        let mut hit = false;
        self.positions.clear();
        self.bullets.retain(|b| {
            let x = b.x / Q;
            let y = b.y / Q;
            if !(0..=640).contains(&x) || !(0..=360).contains(&y) {
                return false;
            }
            let dx = x - self.x / Q;
            let dy = y - self.y / Q;
            if !hit && self.invincible == 0 && dx * dx + dy * dy <= 81 {
                hit = true;
                return false;
            }
            self.positions.push(x as i16);
            self.positions.push(y as i16);
            true
        });
        if hit {
            self.hp -= 1;
            self.hits += 1;
            self.invincible = 50;
        }
    }

    fn spawn_wave(&mut self) {
        self.rng = self.rng.wrapping_mul(1664525).wrapping_add(1013904223);
        let dx = self.x / Q - BOSS_X;
        let dy = self.y / Q - BOSS_Y;
        let aim = DIR
            .iter()
            .enumerate()
            .max_by_key(|(_, (x, y))| x * dx + y * dy)
            .unwrap()
            .0 as i32;
        for index in 0..self.rays {
            if self.bullets.len() >= MAX_BULLETS {
                break;
            }
            let phase = (self.rng >> 28) as i32;
            let angle = match self.pattern {
                0 => aim + index as i32 * 24 / (self.rays - 1) as i32 - 12,
                1 => phase + (64 * index / self.rays) as i32,
                _ => (self.wave * 7 + index * 4) as i32,
            };
            let (ux, uy) = DIR[angle.rem_euclid(64) as usize];
            self.bullets.push(Bullet {
                x: BOSS_X * Q,
                y: BOSS_Y * Q,
                vx: ux * self.speed / 60,
                vy: uy * self.speed / 60,
            });
        }
        self.wave += 1;
    }

    pub fn ticks(&self) -> u32 {
        self.tick
    }
    pub fn player_x(&self) -> i32 {
        self.x / Q
    }
    pub fn player_y(&self) -> i32 {
        self.y / Q
    }
    pub fn life(&self) -> u32 {
        self.hp
    }
    pub fn boss_life(&self) -> u32 {
        self.boss_hp
    }
    pub fn impacts(&self) -> u32 {
        self.hits
    }
    pub fn flash(&self) -> bool {
        self.invincible > 0
    }
    pub fn shooting(&self) -> bool {
        self.shot >= 13
    }
    pub fn telegraph(&self) -> bool {
        self.tick % self.interval >= self.interval - self.warning
    }
    pub fn points(&self) -> *const i16 {
        self.positions.as_ptr()
    }
    pub fn count(&self) -> usize {
        self.bullets.len()
    }
    pub fn result(&self) -> u32 {
        if self.hp == 0 {
            2
        } else if self.boss_hp == 0 {
            1
        } else if self.tick >= 5400 {
            3
        } else {
            0
        }
    }
}
