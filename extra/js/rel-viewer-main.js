let drawn_tiles = [];
let drawn_tiles_xy = [];

let tile_gap = 1;

const canvas = document.querySelector("#main-canvas");
canvas.ctx = canvas.getContext("2d");

const ui_canvas = document.querySelector("#ui-canvas");
ui_canvas.ctx = ui_canvas.getContext("2d");

GC.events.add("tilesetMapReady", draw_sorted_tileset);
window.onresize = draw_sorted_tileset;

function draw_sorted_tileset() {

    let disp_cols = Math.floor(window.innerWidth / (GC.options.tile_size + tile_gap));
    let disp_rows = Math.ceil(GC.tileset_map.tiles.length / disp_cols);

    canvas.width = disp_cols * (GC.options.tile_size + tile_gap);
    canvas.height = disp_rows * (GC.options.tile_size + tile_gap);

    ui_canvas.width = canvas.width;
    ui_canvas.height = canvas.height;

    canvas.ctx.fillStyle = "#ffff6fff";
    canvas.ctx.fillRect(0, 0, canvas.width, canvas.height);

    let tile_id = 0;

    for (let y = 0; y < disp_rows; y++) {
        for (let x = 0; x < disp_cols; x++) {

            let tile = GC.tileset_parser.tile_by_id(tile_id);
            if (tile) {

                canvas.ctx.drawImage(
                    GC.tileset_parser.tileset_src,
                    tile.src_x, tile.src_y,
                    GC.options.src_tile_size, GC.options.src_tile_size,
                    x * (GC.options.tile_size + tile_gap),
                    y * (GC.options.tile_size + tile_gap),
                    GC.options.tile_size, GC.options.tile_size
                );

                let new_drawn_tile = { x: x, y: y, src_tile: tile };
                drawn_tiles.push(new_drawn_tile);
                tile.ui_index = drawn_tiles.indexOf(new_drawn_tile);

                if (!drawn_tiles_xy[y]) {
                    drawn_tiles_xy[y] = [];
                }
                drawn_tiles_xy[y][x] = tile.ui_index;

                tile_id++;
            }
        }
    }
    draw_ui_canvas();
}

/********* UI : DRAW / GET **********/

function draw_ui_canvas() {
    ui_canvas.ctx.clearRect(0, 0, ui_canvas.width, ui_canvas.height);
    ui_canvas.ctx.fillStyle = "#baff70ff";

    for (let tile of selected_tiles) {
        let ui_tile = drawn_tiles[tile.ui_index];
        ui_canvas.ctx.fillRect(ui_tile.x * (GC.options.tile_size + tile_gap), ui_tile.y * (GC.options.tile_size + tile_gap), GC.options.tile_size, GC.options.tile_size);
    }

    ui_canvas.ctx.fillStyle = "#70f3ffff";

    for (let tile of related_tiles) {
        let ui_tile = drawn_tiles[tile.ui_index];
        ui_canvas.ctx.fillRect(ui_tile.x * (GC.options.tile_size + tile_gap), ui_tile.y * (GC.options.tile_size + tile_gap), GC.options.tile_size, GC.options.tile_size);
    }
}

function get_ui_tile(x, y) {
    return drawn_tiles[drawn_tiles_xy[y][x]];
}

/********* UI : INTERACTIONS **********/

let hovered_tile_coords = false;
let selected_tiles = [];
let related_tiles = [];

ui_canvas.onmousemove = function (e) {

    let mouse_coords = {
        x: e.x - ui_canvas.offsetLeft,
        y: e.y - ui_canvas.offsetTop + window.scrollY
    }

    hovered_tile_coords = {
        x: Math.max(0, Math.floor(mouse_coords.x / (GC.options.tile_size + tile_gap))),
        y: Math.max(0, Math.floor(mouse_coords.y / (GC.options.tile_size + tile_gap)))
    }

}

ui_canvas.onmouseout = function () {
    hovered_tile_coords = false;
}

ui_canvas.onclick = function () {

    let clicked_tile = get_ui_tile(hovered_tile_coords.x, hovered_tile_coords.y);
    if (clicked_tile) {
        clicked_tile = clicked_tile.src_tile;
    } else {
        return;
    }

    if (!selected_tiles.includes(clicked_tile) || selected_tiles.length > 1) {
        selected_tiles = [clicked_tile];
    } else {
        selected_tiles = [];
    }

    onSelectionUpdate();
    draw_ui_canvas();
}

function onSelectionUpdate() {

    let related_ids = selected_tiles[0]?.related;

    related_tiles = [];

    if (!related_ids) {return;}

    for (let rt of related_ids) {
        related_tiles.push(GC.tileset_parser.tile_by_id(rt));
    }

}