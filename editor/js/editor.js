const map_cols = 15;
const map_rows = 15;

/***************/

const custom_map = [];

for (let y = 0; y < map_rows; y++) {
    custom_map.push([]);
}

/***************/

let selected_tile_id = false;
let selected_tile = false;

const sel_canvas = document.querySelector("#selection_canvas");
sel_canvas.ctx = sel_canvas.getContext("2d");

function update_selected() {

    selected_tile_id = localStorage.getItem("gcme_tile_id");

    selected_tile = GC.tileset_parser.tile_by_id(selected_tile_id);
    
    sel_canvas.ctx.clearRect(0, 0, sel_canvas.width, sel_canvas.height);

    sel_canvas.ctx.drawImage(
                    GC.tileset_parser.tileset_src,
                    selected_tile.src_x, selected_tile.src_y,
                    GC.options.src_tile_size, GC.options.src_tile_size,
                    0, 0, 64, 64
                );

}

GC.events.add("tilesetMapReady", function(){

    update_selected();
    window.addEventListener("storage", update_selected);

    resize_canvas();
    repos_canvas();
    draw_grid();
    draw_player();

});

window.addEventListener("resize", repos_canvas);

/************************/

const canvas = document.querySelector("#main-canvas");
const grid_canvas = document.querySelector("#grid-canvas");
const ui_canvas = document.querySelector("#ui-canvas");
canvas.ctx = canvas.getContext("2d");
ui_canvas.ctx = ui_canvas.getContext("2d");
grid_canvas.ctx = grid_canvas.getContext("2d");
const player = document.querySelector("#player-sprite");

const toolbar = document.querySelector("#toolbar");
const vp = document.querySelector("#vp");
const vp_inner = document.querySelector("#vp-inner");


function resize_canvas() {

    let h = map_rows * GC.options.tile_size;
    let w = map_cols * GC.options.tile_size;

    vp_inner.style.height = h + "px";
    vp_inner.style.width = w + "px";

    canvas.height = h;
    canvas.width = w;
    grid_canvas.height = h;
    grid_canvas.width = w;
    ui_canvas.height = h;
    ui_canvas.width = w;

    player.style.top = Math.floor(map_rows / 2) * GC.options.tile_size + "px";
    player.style.left = Math.floor(map_cols / 2) * GC.options.tile_size + "px";

}

function repos_canvas() {
    let x = Math.round((vp.offsetWidth - canvas.width) / 2);
    let y = Math.round((vp.offsetHeight - canvas.height) / 2);

    vp_inner.style.left = x + "px";
    vp_inner.style.top = y + "px";
}


function draw_grid() {

    grid_canvas.ctx.strokeStyle = "#FFFFFF";
    grid_canvas.ctx.lineWidth = 0.25;

    for (let y = 0; y <= map_rows; y++) {
        grid_canvas.ctx.beginPath();
        grid_canvas.ctx.moveTo(0, y * GC.options.tile_size);
        grid_canvas.ctx.lineTo(grid_canvas.height, y * GC.options.tile_size);
        grid_canvas.ctx.stroke();
    }

    for (let x = 0; x <= map_cols; x++) {
        grid_canvas.ctx.beginPath();
        grid_canvas.ctx.moveTo(x * GC.options.tile_size, 0);
        grid_canvas.ctx.lineTo(x * GC.options.tile_size, grid_canvas.width);
        grid_canvas.ctx.stroke();
    }

}

function draw_player() {
    player.style.backgroundImage = "url(../"+GC.options.player_tileset_src_path+")";
    player.style.width = GC.options.tile_size + "px";
    player.style.height = GC.options.tile_size + "px";
}

const hovered_coords = {x:false,y:false};

ui_canvas.addEventListener("mousemove", function(e){

    hovered_coords.x = Math.max(0, Math.floor(e.layerX / GC.options.tile_size));
    hovered_coords.y = Math.max(0, Math.floor(e.layerY / GC.options.tile_size));

    update_hover_fx();

    if (ui_mousedown) {
        update_custom_map();
        update_main_canvas();
    }

});

ui_canvas.addEventListener("mouseout", function(){

    hovered_coords.x = false;
    hovered_coords.y = false;

    update_hover_fx();

});

let ui_mousedown = false;

ui_canvas.addEventListener("mousedown", function(){
    update_custom_map();
    update_main_canvas();
    ui_mousedown = true;
});

ui_canvas.addEventListener("mouseup", function(){
    ui_mousedown = false;
});

function update_hover_fx() {

    ui_canvas.ctx.clearRect(0, 0, ui_canvas.width, ui_canvas.height);

    if (hovered_coords.x === false || hovered_coords.y === false) {return}

    ui_canvas.ctx.fillStyle = "#70f3ffff";

    ui_canvas.ctx.fillRect(hovered_coords.x * GC.options.tile_size, hovered_coords.y * GC.options.tile_size, GC.options.tile_size, GC.options.tile_size);
}

function update_custom_map() {

    custom_map[hovered_coords.y][hovered_coords.x] = selected_tile_id;

    let data = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(custom_map));
    document.querySelector("#export_btn").setAttribute("href", data);

}

function update_main_canvas() {

    canvas.ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let y in custom_map) {
        for (let x in custom_map[y]) {
            if (x && custom_map[y][x]) {

                let used_tile = GC.tileset_parser.tile_by_id(custom_map[y][x]);

                canvas.ctx.drawImage(
                    GC.tileset_parser.tileset_src,
                    used_tile.src_x, used_tile.src_y,
                    GC.options.src_tile_size, GC.options.src_tile_size,
                    x * GC.options.tile_size, y * GC.options.tile_size,
                    GC.options.tile_size, GC.options.tile_size
                );   
            }
        }
    }
}