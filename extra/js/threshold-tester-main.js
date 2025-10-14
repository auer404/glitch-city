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

    let disp_cols = Math.floor(window.innerWidth / 2 / (GC.options.tile_size + tile_gap));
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

                let new_drawn_tile = { x:x, y:y, src_tile:tile };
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
}

let tile_details = document.querySelector("#tile_details");

function draw_selected_tiles_detail() {
    tile_details.innerHTML = "";
    if (selected_tiles.length > 0) {
        tile_details.innerHTML = "<h2>Selected :<span> </span></h2>";
        var span = tile_details.querySelector("h2 span");
    }
    for (let tile of selected_tiles) {
        if (span.innerHTML != " ") {
            span.innerHTML += " / ";
        }
        span.innerHTML += tile.id;
        let ui_tile = drawn_tiles[tile.ui_index];
        let d_canvas = document.createElement("canvas");
        tile_details.appendChild(d_canvas);
        d_canvas.width = 96; d_canvas.height = 96;
        d_canvas.getContext("2d").drawImage(
            GC.tileset_parser.tileset_src,
                    tile.src_x, tile.src_y,
                    GC.options.src_tile_size, GC.options.src_tile_size,
                    0, 0,
                    96, 96
                );
    }
}

function get_ui_tile(x,y) {
    return drawn_tiles[drawn_tiles_xy[y][x]];
}

/********* UI : INTERACTIONS **********/

let hov_id_output = document.querySelector("#hovered_id");
let hovered_tile_coords = false;
let selected_tiles = [];

ui_canvas.onmousemove = function(e) {
 
    let mouse_coords = {
        x:e.x - ui_canvas.offsetLeft,
        y:e.y - ui_canvas.offsetTop + window.scrollY
    }

    hovered_tile_coords = {
        x:Math.max(0,Math.floor(mouse_coords.x / (GC.options.tile_size + tile_gap))),
        y:Math.max(0,Math.floor(mouse_coords.y / (GC.options.tile_size + tile_gap)))
    }

    let hovered_tile = get_ui_tile(hovered_tile_coords.x , hovered_tile_coords.y);
    if ( hovered_tile) {
        hov_id_output.textContent = "Tile #" + hovered_tile.src_tile.id;
    }
}

ui_canvas.onmouseout = function() {
    hovered_tile_coords = false;
    hov_id_output.textContent = "";
}

ui_canvas.onclick = function() {

    let clicked_tile = get_ui_tile(hovered_tile_coords.x , hovered_tile_coords.y);
    if (clicked_tile) {
        clicked_tile = clicked_tile.src_tile;
    } else {
        return;
    }

    if (!shift_pressed) {
        if (!selected_tiles.includes(clicked_tile) || selected_tiles.length > 1) {
            selected_tiles = [clicked_tile];
        } else {
            selected_tiles = [];
        }
    } else {
        if (!selected_tiles.includes(clicked_tile)) {
            selected_tiles.push(clicked_tile);
        } else {
            selected_tiles.splice(selected_tiles.indexOf(clicked_tile), 1);
        }
    }
    onSelectionUpdate();
    draw_ui_canvas();
    draw_selected_tiles_detail();
}

let shift_pressed = false;

window.addEventListener("keydown",function(e){
    if (e.key == "Shift") {
        shift_pressed = true;
    }
});

window.addEventListener("keyup",function(e){
    if (e.key == "Shift") {
        shift_pressed = false;
    }
});

/****** RELATIONS *******/

let ranges = Array.from(document.querySelectorAll(".threshold"));

GC.events.add("tilesetMapReady", function(){

    let saved_thresholds = localStorage.getItem("RM_thresholds");

    if (saved_thresholds) {
        GC.tileset_parser.relations_module.thresholds = JSON.parse(saved_thresholds);
    }

    for (let r of ranges) {

        r.label = r.getAttribute("data-threshold");
        r.monitor = r.nextElementSibling;
        r.output = function(){
            let v = this.value * 1;
            this.monitor.textContent = v.toFixed(2);
        }

        r.value = GC.tileset_parser.relations_module.thresholds[r.label]
        r.output();
        r.oninput = function(){
            GC.tileset_parser.relations_module.thresholds[this.label] = this.value;
            localStorage.setItem("RM_thresholds",JSON.stringify(GC.tileset_parser.relations_module.thresholds));
            this.output();
            output_relations();
        }
    }

    let saved_selection = localStorage.getItem("selected_tiles");

    if (saved_selection) {
        selected_tiles = JSON.parse(saved_selection);
        onSelectionUpdate();
        draw_ui_canvas();
        draw_selected_tiles_detail();

        output_relations();
    }

});

let log = document.querySelector("#log");

function onSelectionUpdate() {

    localStorage.setItem("selected_tiles",JSON.stringify(selected_tiles));

    if (selected_tiles.length == 2) {
            output_relations();
        } else {
            log.innerHTML = "";
        }
}

function output_relations() {
    if (selected_tiles.length != 2) {return}
    log.innerHTML = JSstr(GC.tileset_parser.relations_module.simplified_relation_check(selected_tiles[0], selected_tiles[1])) + "<br>";
}

function JSstr(obj) {
    let output = JSON.stringify(obj);
    output = output.replace(/,+/g,",<br>");
    output = output.replace(/{+/g,"");
    output = output.replace(/}+/g,"");
    output = output.replace(/:+/g,": ");
    output = output.replace(/true+/g,"<b style='color:green'>true</b>");
    output = output.replace(/false+/g,"<b style='color:red'>false</b>");
    return output;
}