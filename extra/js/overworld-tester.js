const canvas = document.querySelector("#main-canvas");
canvas.ctx = canvas.getContext("2d");

const summary = document.querySelector("#summary");
const ranges = document.querySelectorAll("input[type='range']");
const prod_reset_btn = document.querySelector("#prod_reset_btn");
const hard_reset_btn = document.querySelector("#hard_reset_btn");
const rebuild_btn = document.querySelector("#rebuild_btn");
const download_btn = document.querySelector("#download_btn");

let default_GC_options = {};

GC.events.add("optionsFetched", function(o){
    default_GC_options = JSON.parse(JSON.stringify(o));
    options_hard_reset();
});

function options_hard_reset() {
    GC.options.tile_rows = 9;
    GC.options.tile_columns = 9;
    GC.options.panel_rows = 1;
    GC.options.panel_columns = 1;
    GC.options.initial_tile_id = GC.tileset_map?.tiles?.length - 1 || "awaiting tsm";
    GC.options.initial_gap_tolerance = 0;
    GC.options.propagation_gap_tolerance = 0;
    GC.options.max_gap_tolerance = 0;
    GC.options.big_gap_probability = 0;
    GC.options.repeat_probability = 0;
}

function update_dlbtn_data() {
    let data = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(GC.options));
    download_btn.setAttribute("href", data);
}

GC.events.add("tilesetMapReady", function (tsm) {

    if (GC.options.initial_tile_id == "awaiting tsm") {
        GC.options.initial_tile_id = tsm.tiles.length - 1;
    }

    document.querySelector("#ui").classList.remove("notready");

    rebuild_btn.onclick = GC.overworld.init.bind(GC.overworld);

    hard_reset_btn.onclick = function() {
        options_hard_reset();
        update_range_values();
        GC.overworld.init();
    }

    prod_reset_btn.onclick = function() {
        GC.options = JSON.parse(JSON.stringify(default_GC_options));
        update_range_values();
        GC.overworld.init();
    }

    download_btn.setAttribute("download", "options.json");

    update_dlbtn_data();

    for (r of ranges) {
        r.output = r.nextElementSibling;
        r.ud_output = function () {
            this.output.textContent = this.value;
        }

        if (r.getAttribute("data-max") == "tiles.length") {
            r.setAttribute("max", GC.tileset_map.tiles.length - 1);
        }

        r.addEventListener("input", function () {
            this.ud_output();
        });

        r.addEventListener("change", function () {
            GC.options[this.getAttribute("data-option")] = this.value * 1;
            this.ud_output();
            update_dlbtn_data();
            GC.overworld.init();
        });
    }

    update_range_values();

});

function update_range_values() {
    for (let r of ranges) {
        r.value = GC.options[r.getAttribute("data-option")];
        r.ud_output();
    }
}

let tiles_used = [];
let rebuild_start_ts;

GC.events.add("overworldSized", function (ow) {
    canvas.width = ow.columns * GC.options.tile_size;
    canvas.height = ow.rows * GC.options.tile_size;

    tiles_used = [];
    rebuild_start_ts = Date.now();

});

GC.events.add("overworldTileReady", function (tile) {

    summary.innerHTML = "&nbsp;<br>Building overworld...<br>&nbsp;";

    let used_id = tile.uses.id;

    if (!tiles_used.includes(used_id)) {
        tiles_used.push(used_id);
    }

    canvas.ctx.drawImage(
        GC.tileset_parser.tileset_src,
        tile.uses.src_x, tile.uses.src_y,
        GC.options.src_tile_size, GC.options.src_tile_size,
        tile.x * GC.options.tile_size,
        tile.y * GC.options.tile_size,
        GC.options.tile_size, GC.options.tile_size
    );
});

GC.events.add("overworldReady", function (ow) {

    let elapsed = (Date.now() - rebuild_start_ts) / 1000;
    elapsed = elapsed.toFixed(2);

    summary.innerHTML = `<span>Overworld is <b>${ow.columns}</b> × <b>${ow.rows}</b> tiles (<b>${ow.columns * ow.rows}</b> total).<br>Patterns used : <b>${tiles_used.length}</b> / ${GC.tileset_map.tiles.length}.<br>Time taken : <b>${elapsed}s</b>.</span>`;
});