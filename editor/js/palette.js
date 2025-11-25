let drawn_tiles = [];
let drawn_tiles_xy = [];

let tile_gap = 1;

const palette_canvas = document.querySelector("#palette-canvas");
palette_canvas.ctx = palette_canvas.getContext("2d");

const palette_ui_canvas = document.querySelector("#palette-ui-canvas");
palette_ui_canvas.ctx = palette_ui_canvas.getContext("2d");

GC.events.add("tilesetMapReady", draw_palette);
window.onresize = draw_palette;

function draw_palette() {

    let disp_cols = Math.floor(window.innerWidth / (GC.options.tile_size + tile_gap));
    let disp_rows = Math.ceil(GC.tileset_map.tiles.length / disp_cols);

    palette_canvas.width = disp_cols * (GC.options.tile_size + tile_gap);
    palette_canvas.height = disp_rows * (GC.options.tile_size + tile_gap);

    palette_ui_canvas.width = palette_canvas.width;
    palette_ui_canvas.height = palette_canvas.height;

    palette_canvas.ctx.fillStyle = "#ffff6fff";
    palette_canvas.ctx.fillRect(0, 0, palette_canvas.width, palette_canvas.height);

    let tile_id = 0;

    for (let y = 0; y < disp_rows; y++) {
        for (let x = 0; x < disp_cols; x++) {

            let tile = GC.tileset_parser.tile_by_id(tile_id);
            if (tile) {

                palette_canvas.ctx.drawImage(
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
    draw_palette_ui_canvas();
}

/********* UI : DRAW / GET **********/

function draw_palette_ui_canvas() {
    palette_ui_canvas.ctx.clearRect(0, 0, palette_ui_canvas.width, palette_ui_canvas.height);
    palette_ui_canvas.ctx.fillStyle = "#baff70ff";

    let selected_tile_id = localStorage.getItem("gcme_tile_id") || false;

    selected_tile = GC.tileset_parser.tile_by_id(selected_tile_id);

    if (selected_tile) {
        let ui_tile = drawn_tiles[selected_tile.ui_index];
        palette_ui_canvas.ctx.fillRect(ui_tile.x * (GC.options.tile_size + tile_gap), ui_tile.y * (GC.options.tile_size + tile_gap), GC.options.tile_size, GC.options.tile_size);

    }
}

function get_ui_tile(x, y) {
    return drawn_tiles[drawn_tiles_xy[y][x]];
}

/********* UI : INTERACTIONS **********/

let hovered_tile_coords = false;
let selected_tile = false;

palette_ui_canvas.onmousemove = function (e) {

    let mouse_coords = {
        x: e.x - palette_ui_canvas.offsetLeft,
        y: e.y - palette_ui_canvas.offsetTop + window.scrollY
    }

    hovered_tile_coords = {
        x: Math.max(0, Math.floor(mouse_coords.x / (GC.options.tile_size + tile_gap))),
        y: Math.max(0, Math.floor(mouse_coords.y / (GC.options.tile_size + tile_gap)))
    }

}

palette_ui_canvas.onmouseout = function () {
    hovered_tile_coords = false;
}

palette_ui_canvas.onclick = function () {

    let clicked_tile = get_ui_tile(hovered_tile_coords.x, hovered_tile_coords.y);
    if (clicked_tile) {
        clicked_tile = clicked_tile.src_tile;
    } else {
        return;
    }

    selected_tile = clicked_tile;

    localStorage.setItem("gcme_tile_id", selected_tile.id);

    draw_palette_ui_canvas();
}