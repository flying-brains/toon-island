// src/ 를 합쳐 더블클릭으로 열리는 단일 HTML(index.html)을 만든다.  실행: node build.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.dirname(fileURLToPath(import.meta.url)), rd = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const js = ['1_engine.js', '2_kit.js', '3_furniture.js', '4_plan.js', '5_island.js', '6_world.js', '6a_cars.js', '6b_vehicles.js', '6c_crash.js', '6d_me.js', '7_places.js', '7a_sites.js', '7b_shops.js', '7c_race.js', '7d_lab.js', '7e_work.js', '7f_rescue.js', '7g_haul.js', '7ga_depot.js', '7h_fun.js', '7hw_wind.js', '7i_far.js', '8_game.js', '8a_title.js', '8b_life.js', '8bb_break.js', '8bc_trailer.js', '8c_events.js', '8cb_wreck.js', '8d_ufo.js', '8e_jobs.js', '8ea_depot.js', '8f_home.js', '8g_story.js', '8h_story2.js', '8i_story3.js', '8j_grow.js', '8k_garage.js', '8l_taxi.js', '8m_homelife.js', '8n_cargo.js', '8o_favor.js', '8p_hang.js', '8q_ramp.js', '8r_sidecar.js', '8s_stars.js', '8t_wanted.js', '8u_arrest.js', '9_sound.js'].map(f => `// ==== ${f} ====\n` + rd(f)).join('\n');
const three = 'data:text/javascript;base64,' + Buffer.from(rd('three.module.min.js')).toString('base64');
const out = rd('page.html').replace('/*THREE*/', () => three).replace('/*MAIN*/', () => js);
fs.writeFileSync(path.join(root, 'index.html'), out);
console.log('index.html', (out.length / 1024 | 0) + 'KB');
