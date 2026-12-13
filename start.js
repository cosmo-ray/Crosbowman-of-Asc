//           DO WHAT THE FUCK YOU WANT TO PUBLIC LICENSE
//                   Version 2, December 2004
//
// Copyright (C) 2023 Matthias Gatto <uso.cosmo.ray@gmail.com>
//
// Everyone is permitted to copy and distribute verbatim or modified
// copies of this license document, and changing it is allowed as long
// as the name is changed.
//
//            DO WHAT THE FUCK YOU WANT TO PUBLIC LICENSE
//   TERMS AND CONDITIONS FOR COPYING, DISTRIBUTION AND MODIFICATION
//
//  0. You just DO WHAT THE FUCK YOU WANT TO.

const ANIM_METADATA = 10
const BOSS_METADATA = 10
const BOSS_TIMER_IDX = 0

const GUARD_HEAD = `
    ____
   |####|
  /#####\\
 |#-  ###\\
 //      \\
  --     /
  |/    |
    ----
`


const MAGE_HEAD = `
     /\\
    /  \\
   /  | \\
__/ | | |\\__
   ^   \\\\\\\\
 /      \\\\\\\\
   _     \\\\\\\\
         \\\\\\\\\\\\
     -- \\\\\\\\\\\\\\
`

const mage_head_path = "img/heads/mage.png"

const jean_head_armors_path = ["img/heads/jean-nacked.png",
			       "img/heads/jean-light-armor.png",
			       "img/heads/jean-half-armor.png",
			       "img/heads/jean-armored.png"]

let jean_head_path = jean_head_armors_path[0]

function monster_dead_next(wid, anim_info)
{
    let garbage_colector = yeCreateArray()
    let state = anim_info.geti(ANIM_METADATA)
    state += 1
    if (state > 12) {
 	return 2
    }
    anim_info.setAt(ANIM_METADATA, state)
    let rect = ywRectCreateInts(24 + 31 * state, 147, 28, 28)
    let explosion_i = ywTextureNewImg("./M484ExplosionSet2.png", rect, garbage_colector);
    let pos = ywCanvasObjPos(anim_info.get(0))

    anim_info.setAt(1, 100000)
    let a = ywCanvasNewImgFromTexture(wid, ywPosX(pos), ywPosY(pos), explosion_i)
    yeCreateIntAt(TYPE_ANIMATION, a, "amap-t", YCANVAS_UDATA_IDX)

    ywCanvasRemoveObj(wid, anim_info.get(0))
    anim_info.setAt(0, a)
    return 0
}

function monster_dead(wid, mon)
{
    let rect = ywRectCreateInts(24, 148, 24, 24)
    // not sure the textures are garbage collected, so an array is use to store them
    let garbage_colector = yeCreateArray()
    let explosion_0 = ywTextureNewImg("./M484ExplosionSet2.png", rect, garbage_colector);
    let anime_info = yamap_push_animation(wid, mon.get(1), explosion_0, 200000, yeCreateFunction("monster_dead_next"))
    anime_info.setAt(ANIM_METADATA, 0)
    return 2
}

function lvl_up(wid)
{
    let rand = yuiRand() & 3
    let pc = wid.get("pc")
    let old_pc = yeCreateCopy(pc)
    let lvl_up_sts = "I feel stronger !\nlvl up              \n"
    if (pc.geti("xp") > 32) {
	pc.addAt("max_life", 1)
	pc.get("stats").addAt("strength", 1)
	pc.get("stats").addAt("agility", 1)
    }
    switch (rand) {
    case 0:
	pc.addAt("max_life", 1)
	pc.get("stats").addAt("strength", 1)
	pc.get("stats").addAt("agility", 1)
	break;
    case 1:
	pc.get("stats").addAt("agility", 2)
	break;
    case 2:
	pc.get("stats").addAt("strength", 2)
	break;
    case 3:
	pc.addAt("max_life", 4)
	break;
    }
    lvl_up_sts += "got " + (pc.geti("max_life") - old_pc.geti("max_life")) + " life\n"
    lvl_up_sts += "got " + (pc.get("stats").geti("strength") - old_pc.get("stats").geti("strength")) + " strength\n"
    lvl_up_sts += "got " + (pc.get("stats").geti("agility") - old_pc.get("stats").geti("agility")) + " agility"
    wid.get("next-lvl").mult(2)
    pc.setAt("life", pc.geti("max_life"))
    y_set_head_img(jean_head_path)
    y_stop_head(wid, ywCanvasPix0X(wid), ywCanvasPix0Y(wid), lvl_up_sts)
    y_set_head_img(mage_head_path)
    return 1
}

function armor(wid)
{
    let pc = wid.get("pc")
    let armor = pc.get("armor")

    if (!armor) {
	armor = yeCreateArray(pc, "armor")
    }
    let protect = armor.geti("protect") + 1
    jean_head_path = jean_head_armors_path[protect]
    armor.setAt("protect", protect)
    let pc_handler = yeGet(wid, "pc_handler")
    let textures = pc_handler.get("txts")
    let base = textures.get("base")

    if (protect > 3 || protect < 1)
	return 2
    let armor_txt = ywTextureNewImg("jean.png", ywRectCreateInts((32 * (protect - 1)), 64, 32, 32),
				    null, null)

    for (b of base) {
	    ywTextureMergeTexture(armor_txt, b, null, null, null)
    }
    for (d of textures.get("dash")) {
	    ywTextureMergeTexture(armor_txt, d, null, null, null)
    }
    for (j of textures.get("jmp")) {
	    ywTextureMergeTexture(armor_txt, j, null, null, null)
    }
    for (p of textures.get("punch")) {
	    ywTextureMergeTexture(armor_txt, p, null, null, null)
    }

    y_set_head_img(jean_head_path)
    y_stop_head(wid, ywCanvasPix0X(wid), ywCanvasPix0Y(wid), "some nice armor, I could use")
    y_set_head_img(mage_head_path)
    return 2
}


function win_stat(wid, obj, stat, amount)
{
    let pc = wid.get("pc")
    stat = stat.s()
    if (stat == "life") {
	let new_life = pc.geti("life") + amount.i()
	if (new_life > pc.geti("max_life"))
	    new_life = pc.geti("max_life")
	pc.setAt("life", new_life)
    } else if (stat == "gold") {
	let new_gold = pc.geti("money") + amount.i()
	pc.setAt("money", new_gold)
    }
    y_stop_head(wid, ywCanvasPix0X(wid), ywCanvasPix0Y(wid),
		"Gain +" + amount.i() + " " + stat)
    yamap_pc_stop(wid)
    return 2
}

function monster_drop(wid, mon, _mon_info)
{
    const percent = yuiRand() % 100
    let threshold = 5
    const nb_output = 5
    print(percent, " < ", threshold)
    if (percent > threshold) {
        return
    }
    let rand_res = yuiRand() % nb_output;
    let objs = wid.get("_mi").get("objs")
    let o = yeCreateArray()
    let action = yeCreateArray();
    let money_win = 1
    action.push("usoa.win_stat")
    switch (rand_res) {
    case 0:
	o.push("blue-potion")
	action.push("life")
	action.push(5)
	break;
    case 1:
	o.push("green-push")
	action.push("life")
	action.push(3)
	break;
    case 4:
	money_win += (yuiRand() % 5);
    case 3:
	money_win += (yuiRand() % 5);
    case 2:
	o.push("gold")
	action.push("gold")
	action.push(money_win)
	break;
    }
    o.push(action)
    objs.push(o)
    let m_pos = mon.get(1)
    yamap_push_obj(wid, ywPosCreate(ywPosX(m_pos) / 32, ywPosY(m_pos) / 32),
                   yeLen(objs) - 1)
}

function talk(wid, obj, txt, who)
{
    if (!obj.get("timer"))
	yeCreateInt(2000005, obj, "timer")
    else
	yeAddInt(obj.get("timer"), ywidGetTurnTimer())

    let txt_s = null
    if (txt.type() == YSTRING) {
	txt_s = txt.s
    } else {
	txt_s = ""
	for (s of txt) {
	    txt_s = txt_s + s.s() + "\n"
	}
    }
    if (obj.geti("timer") > 2000000) {
	if (yeType(who) == YSTRING && who.s() == "mage") {
	    y_set_head_img(mage_head_path)
	}
	y_stop_head(wid, ywCanvasPix0X(wid), ywCanvasPix0Y(wid), txt_s)
	obj.setAt("timer", 0)
	yamap_pc_stop(wid)
    }
}

function can_longjmp(wid)
{
    let pc = wid.get("pc")
    y_set_head_img(mage_head_path)
    pc.setAt("jmp-power", 10)
    y_stop_head(wid, ywCanvasPix0X(wid), ywCanvasPix0Y(wid), "You can now jump longer")
    return 2 | 0x10
}

function can_upshoot(wid)
{
    ygGet("stop-screen.y_set_head_img").call(mage_head_path)
    wid.setAt("can_upshoot", 1)
    y_stop_head(wid, ywCanvasPix0X(wid), ywCanvasPix0Y(wid), "You can now upshoot, also some block might be destructible")
    return 0x12
}

function menu_action(wid, events)
{
    if (yevIsKeyDown(events, Y_ESC_KEY)) {
	wid.setAt("action", wid.get("_old_action"))
	wid.rm("_old_action")
	ywCanvasClearArray(wid, wid.get("_menu_stuff"));
	wid.rm("_menu_stuff")
	return
    }
}

function on_esc(wid)
{
    let pc = wid.get("pc")
    wid.setAt("_old_action", wid.get("action"))
    wid.setAt("action", yeCreateFunction(menu_action))
    let menu_stuff = yeCreateArray(wid, "_menu_stuff")
    let wid_pix = wid.get("wid-pix")
    let pix0x = ywCanvasPix0X(wid)
    let pix0y = ywCanvasPix0Y(wid)
    let rect = ywCanvasNewRectangle(wid, pix0x + 10, pix0y + 10,
				    wid_pix.geti(2) - 20, wid_pix.geti(3) - 20,
				    "rgba: 100 100 100 200")
    menu_stuff.push(rect)
    let str = yeCreateString("INFO\nLife: ")
    str.add(pc.geti("life")).add(" / ").add(pc.geti("max_life")).add("\n")
    str.add("xp: ").add(pc.geti("xp")).add("\n")
    str.add("atk: ").add(pc.get("stats").geti("strength"))
    str.add("\nagility: ").add(pc.get("stats").geti("agility"))
    let t = ywCanvasNewTextExt(wid, pix0x + 50, pix0y + 50, str, "rgba: 255 255 255 255")
    menu_stuff.push(t)
}

function bullet(wid, tuple)
{
    let bullet = tuple.get(0)
    let mover = bullet.get(2)
    const turn_timer = tuple.geti(1)
    y_move_obj(bullet.get(3), mover, turn_timer)
}

function boss_push_obj0(wid, tuple)
{
    yamap_push_obj(wid, ywPosCreate(1, 6), 0)
    return 2
}


function boss0_dead(wid, tuple)
{
    yamap_push_obj(wid, ywPosCreate(1, 5), 0)
    yamap_push_obj(wid, ywPosCreate(2, 5), 1)
    return 2
}


function end_anim_boss1(anim_wid)
{
    let parent = anim_wid.get("$father-container")
    let amap_wid = ywCntGetEntry(parent, 0)
    yesCall(ygGet("amap.next"), amap_wid)
    ywCntPopLastEntry(parent)
}

function boss1_dead_animation(wid)
{
    let parent = wid.get("$father-container")
    let anim = yeCreateArray()
    ywPushNewWidget(parent, anim, 0)
    anim.setAt("path", "animations/anim-desc.json")
    anim.setAt("<type>", "small-anim")
    anim.setAt("end", end_anim_boss1)
    return 2
}

function boss1_next_form(wid, tuple)
{
    let boss_i = wid.get("_mi").get("boss")
    let boss = tuple.get(0)
    let boss_canel = boss.get(0)

    boss_i.setAt("life", 20)
    boss_i.setAt("action", "usoa.boss1")
    boss_i.setAt("win", "usoa.boss1_dead_animation")
    let bpos = ywCanvasObjPos(boss_canel) // get boss pos
    let rect = ywRectCreateInts(94, 0, 108, 128)

    let boss_new_canel = ywCanvasNewImg(wid, ywPosX(bpos), ywPosY(bpos),
				   "./threeformsPJ2.png", rect)
    yeCreateIntAt(TYPE_BOSS, boss_new_canel, "amap-t", YCANVAS_UDATA_IDX)

    ywCanvasRemoveObj(wid, boss_canel)
    boss.setAt(0, boss_new_canel)
    return 0
}

function boss1(wid, tuple)
{
    let boss = tuple.get(0)
    let boss_canel = boss.get(0)
    let metadata = boss.get(BOSS_METADATA)
    const turn_timer = tuple.geti(1)
    let mover = boss.get(1)
    let pc = wid.get("_pc")
    let pc_pos = pc.get(0)

    if (!metadata) {
	metadata = yeCreateArrayAt(boss, "boss metadata", BOSS_METADATA)
	metadata.setAt(BOSS_TIMER_IDX, 0)
    }
    const boss_timer = metadata.geti(BOSS_TIMER_IDX)
    let boss_pos = ywCanvasObjPos(boss_canel)

    if (boss_timer < 4000000) {
	y_move_set_xspeed(mover, 16)
    } else if (boss_timer < 6000000) {
	y_move_set_xspeed(mover, -16)
    } else {
	if (pc_pos.geti(0) < boss_pos.geti(0)) {
	    y_move_set_xspeed(mover, -7)
	} else if (pc_pos.geti(0) > boss_pos.geti(0)) {
	    y_move_set_xspeed(mover, 7)
	} else {
	    y_move_set_xspeed(mover, 0)
	}
    }
    // attack every 600000 us
    if (boss_timer % 600000 > (boss_timer + turn_timer) % 600000) {
	let boss_info = wid.get("_mi").get("boss")
	let nb_attack = 2

	if (boss_info.geti("life") < 20)
	    nb_attack = 4
	for (let i = 0; i < nb_attack; ++i) {
	    let pos = i == 0 ? ywPosAddCopy(boss_pos, 80, 10) :
		(i == 1 ? ywPosAddCopy(boss_pos, -20, 10) :
		 (i == 2 ? ywPosAddCopy(boss_pos, 80, 40) :
		  ywPosAddCopy(boss_pos, -20, 40)
		 )
		)
	    let mon = yamap_push_monster(wid, pos, "p")
	    let m_mover = mon.get("mover")
	    y_move_set_xspeed(m_mover, (pc_pos.geti(0) - boss_pos.geti(0)) / 10)
	    y_move_set_yspeed(m_mover, 20)
	}
    }
    metadata.addAt(BOSS_TIMER_IDX, turn_timer)
    y_move_obj(boss_canel, mover, turn_timer)
}

function boss0(wid, tuple)
{
    let boss = tuple.get(0)
    let boss_canel = boss.get(0)
    let metadata = boss.get(BOSS_METADATA)
    const turn_timer = tuple.geti(1)
    let mover = boss.get(1)
    let pc = wid.get("_pc")
    let pc_pos = pc.get(0)

    if (!metadata) {
	metadata = yeCreateArrayAt(boss, "boss metadata", BOSS_METADATA)
	metadata.setAt(BOSS_TIMER_IDX, 0)
    }
    const boss_timer = metadata.geti(BOSS_TIMER_IDX)
    let boss_pos = ywCanvasObjPos(boss_canel)

    if (boss_timer < 4000000) {
	y_move_set_xspeed(mover, 16)
    } else if (boss_timer < 6000000) {
	y_move_set_xspeed(mover, -16)
    } else {
	if (pc_pos.geti(0) < boss_pos.geti(0)) {
	    y_move_set_xspeed(mover, -7)
	} else if (pc_pos.geti(0) > boss_pos.geti(0)) {
	    y_move_set_xspeed(mover, 7)
	} else {
	    y_move_set_xspeed(mover, 0)
	}
    }
    // attack every 600000 us
    if (boss_timer % 600000 > (boss_timer + turn_timer) % 600000) {
	let boss_info = wid.get("_mi").get("boss")
	let nb_attack = 1

	if (boss_info.geti("life") < 20)
	    nb_attack = 2
	for (let i = 0; i < nb_attack; ++i) {
	    let pos = yeCreateCopy(boss_pos)
	    if (i == 0)
		ywPosAddXY(pos, 80, 10)
	    else
		ywPosAddXY(pos, -20, 10)
	    let mon = yamap_push_monster(wid, pos, "p")
	    let m_mover = mon.get("mover")
	    y_move_set_xspeed(m_mover, (pc_pos.geti(0) - boss_pos.geti(0)) / 10)
	    y_move_set_yspeed(m_mover, 20)
	}
    }
    metadata.addAt(BOSS_TIMER_IDX, turn_timer)
    y_move_obj(boss_canel, mover, turn_timer)
}

function new_lancer(wid)
{
    let lancer_base = yeCreateArray()
    let base = ywTextureNew(ywSizeCreate(48, 64), lancer_base, null)
    let body = ywTextureNewImg("lancer-base.png", ywRectCreateInts(0, 0, 32, 64),
			       null, null)
    let leg = ywTextureNewImg("lancer-base.png", ywRectCreateInts(64, 64, 32, 64),
			      null, null)
    ywTextureMergeTexture(body, base, null, null, ywRectCreateInts(16, 0, 32, 64))
    ywTextureMergeTexture(leg, base, null, null, ywRectCreateInts(16, 0, 32, 64))

    let handler = yGenericNewTexturesArray(wid, lancer_base, yeCreateArray(),
					   ywPosCreate(0, 0), null, null)

    let walk_array = yeCreateArray()

    function add_walk_part2(walk_array, rect, have_spear) {
	let base = ywTextureNew(ywSizeCreate(48, 64), walk_array, null)
	let body = ywTextureNewImg("lancer-base.png", ywRectCreateInts(0, 0, 32, 64),
				   null, null)
	let leg = ywTextureNewImg("lancer-base.png", rect, null, null)
	let spear = null
	if (have_spear)
	    spear = ywTextureNewImg("lancer-base.png", ywRectCreateInts(16, 128, 16, 64),
				    null, null)
	ywTextureMergeTexture(body, base, null, ywRectCreateInts(16, 0, 32, 64))
	ywTextureMergeTexture(leg, base, null, ywRectCreateInts(16, 0, 32, 64))
	if (have_spear)
	    ywTextureMergeTexture(spear, base, null, ywRectCreateInts(0, 0, 16, 64))
    }

    function add_walk_part(walk_array, rect) {
	add_walk_part2(walk_array, rect, true)
    }

    add_walk_part(walk_array, ywRectCreateInts(96, 64, 32, 64))
    add_walk_part(walk_array, ywRectCreateInts(64, 128, 32, 64))
    add_walk_part(walk_array, ywRectCreateInts(32, 128, 32, 64))
    add_walk_part(walk_array, ywRectCreateInts(64, 128, 32, 64))

    handler.get("txts").push(walk_array, "walk")

    let turn_array = yeCreateArray()
    add_walk_part(turn_array, ywRectCreateInts(64, 128, 32, 64))
    add_walk_part2(turn_array, ywRectCreateInts(64, 64, 32, 64), false)
    handler.get("txts").push(turn_array, "turn")


    let dead_array = yeCreateArray()
    body = ywTextureNewImg("lancer-base.png", ywRectCreateInts(32, 0, 32, 64),
			   dead_array, null)
    body = ywTextureNewImg("lancer-base.png", ywRectCreateInts(64, 0, 32, 64),
			   dead_array, null)
    body = ywTextureNewImg("lancer-base.png", ywRectCreateInts(94, 0, 32, 64),
			   dead_array, null)
    body = ywTextureNewImg("lancer-base.png", ywRectCreateInts(0, 64, 32, 64),
			   dead_array, null)
    body = ywTextureNewImg("lancer-base.png", ywRectCreateInts(32, 64, 32, 64),
			   dead_array, null)
    handler.get("txts").push(dead_array, "dead")
    return handler
}

function new_skele(wid)
{
    const walk_path = "Monsters_Creatures_Fantasy/Skeleton/Walk.png"
    const death_path = "Monsters_Creatures_Fantasy/Skeleton/Death.png"

    let lancer_base = yeCreateArray()
    let base = ywTextureNewImg(walk_path, ywRectCreateInts(50, 40, 64, 64),
			       lancer_base, null)

    let handler = yGenericNewTexturesArray(wid, lancer_base, yeCreateArray(),
					   ywPosCreate(0, 0), null, null)

    let walk_array = yeCreateArray()

    ywTextureNewImg(walk_path, ywRectCreateInts(50, 40, 64, 64), walk_array, null)
    ywTextureNewImg(walk_path, ywRectCreateInts(200, 40, 64, 64), walk_array, null)
    ywTextureNewImg(walk_path, ywRectCreateInts(345, 40, 64, 64), walk_array, null)

    handler.get("txts").push(walk_array, "walk")


    let dead_array = yeCreateArray()
    ywTextureNewImg(death_path, ywRectCreateInts(50, 40, 64, 96), dead_array, null)
    ywTextureNewImg(death_path, ywRectCreateInts(200, 40, 64, 96), dead_array, null)
    ywTextureNewImg(death_path, ywRectCreateInts(345, 40, 64, 96), dead_array, null)
    handler.get("txts").push(dead_array, "dead")
    return handler
}


function usoa_init(wid)
{
    let animations = yeCreateArray(wid, "monster_animations")
    yeCreateFunction(new_lancer, animations, "lancer")
    yeCreateFunction(new_skele, animations, "skele")


    wid.setAt("<type>", "amap")
    ygGet("usoa").setAt("running_wid", wid)
    let cnt = yeCreateArray()
    yeIncrRef(cnt) // because we return this widget to be set as main, need to be incrref.
    cnt.setAt("<type>", "container")
    yeCreateArray(cnt, "entries")
    cnt.get("entries").push(wid)
    yeDestroy(wid) // because we replace this as the main wid, it need to be manually destroy
    cnt.setAt("cnt-type", "stack")
    let ret = ywidNewWidget(cnt, "container")
    y_set_talk_rect_style("rgba: 200 200 200 200", 3)

    // DEBUG  val uncomment to debug:
    let pc = wid.get("pc")
    pc.setAt("jmp-power", 10)
    wid.setAt("can_upshoot", 1)
    wid.setAt("pc-punch-flag", 1)

    // end debug val


    return ret
}

function mod_init(mod)
{
    let wid = ygInitWidgetModule(mod, "usoa", yeCreateFunction("usoa_init"))
    ygAddModule(Y_MOD_YIRL, mod, "amap")
    ygAddModule(Y_MOD_YIRL, mod, "small-anim")
    mod.setAt("Name", "usoa")

    // this is so wasm module can work
    ygReCreateInt("mods_config.smart_cobject.no_submodule", 1);
    yeCreateFunction(can_upshoot, mod, "can_upshoot")
    yeCreateFunction(can_longjmp, mod, "can_longjmp")
    yeCreateFunction(talk, mod, "talk")
    yeCreateFunction(armor, mod, "armor")
    yeCreateFunction(win_stat, mod, "win_stat")
    yeCreateFunction(boss0, mod, "boss0")
    yeCreateFunction(boss1, mod, "boss1")
    yeCreateFunction(boss0_dead, mod, "boss0_dead")
    yeCreateFunction(boss_push_obj0, mod, "boss_push_obj0")
    yeCreateFunction(boss1_dead_animation, mod, "boss1_dead_animation")
    yeCreateFunction(boss1_next_form, mod, "boss1_next_form")
    yeCreateFunction(bullet, mod, "bullet")
    yeCreateFunction(monster_dead, mod, "monster_dead")
    yeCreateFunction(monster_drop, mod, "monster_drop")

    yeCreateFunction(lvl_up, wid, "lvl_up")
    wid.setAt("<type>", "usoa")
    ywRectCreateInts(8, 0, 16, 32, wid, "pc-collision-projection")
    wid.setAt("map", "intro")

    // DEBUG  val uncomment to debug:
    wid.setAt("map", "lvl02")


    wid.setAt("life-bar", 1)
    wid.setAt("next-lvl", 1)
    wid.setAt("#-yblock", 1)
    wid.setAt("block-up", 1)
    wid.setAt("attack-sprite", "./quarter.png")
    wid.setAt("attack-sprite-size", "half")
    wid.setAt("attack-sprite-threshold", ywPosCreate(0, 3))
    function push_guy_sprite(array, rect) {
	let run = yeCreateArray()
	run.setAt(0, "./jean.png")
	run.setAt(1, rect)
	array.push(run)
    }
    let jmp_sprites = yeCreateArray(wid, "pc-jmp-sprites")
    push_guy_sprite(jmp_sprites, ywRectCreateInts(64, 32, 32, 32))
    let punch_sprites = yeCreateArray(wid, "pc-punch-sprites")
    push_guy_sprite(punch_sprites, ywRectCreateInts(32, 0, 32, 32))
    /* relead */
    //push_guy_sprite(punch_sprites, ywRectCreateInts(64, 0, 32, 32))
    //push_guy_sprite(punch_sprites, ywRectCreateInts(96, 0, 32, 32))

    let dash_sprites = yeCreateArray(wid, "pc-dash-sprites")
    push_guy_sprite(dash_sprites, ywRectCreateInts(96, 32, 32, 32))
    //dash_sprites.push("./guy-dash.png")

    wid.setAt("pc_revers_flip", 1)
    let run_sprites = yeCreateArray(wid, "pc-sprites")
    push_guy_sprite(run_sprites, ywRectCreateInts(0, 0, 32, 32))
    push_guy_sprite(run_sprites, ywRectCreateInts(0, 32, 32, 32))
    push_guy_sprite(run_sprites, ywRectCreateInts(0, 0, 32, 32))
    push_guy_sprite(run_sprites, ywRectCreateInts(32, 32, 32, 32))

    let textures = yeCreateArray(wid, "extra-textures")
    textures.setAt("upshoot", "up-shoot.png")

    let portal_anim = yeCreateHash()
    portal_anim.setAt("path", "img/portal.png")
    let portal_rects = yeCreateArray(portal_anim, "rects")
    portal_rects.push(ywRectCreateInts(32, 0, 32, 32))
    portal_rects.push(ywRectCreateInts(64, 0, 32, 32))
    portal_rects.push(ywRectCreateInts(0, 32, 32, 32))
    portal_rects.push(ywRectCreateInts(32, 32, 32, 32))
    textures.setAt("portal", portal_anim)

    let bullet_array = yeCreateArray()
    bullet_array.setAt(0, "M484ExplosionSet2.png")
    ywRectCreateInts(24, 31, 28, 28, bullet_array)
    textures.setAt("bullet", bullet_array)

    let food_array = yeCreateArray()
    food_array.setAt(0, "foods.png")
    ywRectCreateInts(0, 0, 28, 28, food_array)
    textures.setAt("ramen", food_array)

    textures.setAt("fly", "fly.png")
    textures.setAt("fly2", "fly2.png")
    textures.setAt("mage", "mage.png")
    textures.setAt("gold", "bag.png")
    textures.setAt("red-potion", "red-potion.png")
    textures.setAt("blue-potion", "blue-potion.png")
    textures.setAt("green-potion", "green-potion.png")

    let on_callbacks = yeCreateArray(wid, "on")
    yeCreateFunction(on_esc, on_callbacks, "esc")

    return mod
}
