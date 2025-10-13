GC.tileset_parser = {

    tileset_src: false,

    init: function () {
        this.tileset_src = document.createElement("img");
        this.tileset_src.src = abspath_prefix + GC.options.tileset_src_path;
        this.tileset_src.addEventListener("load", this.fetch_map);
    },

    fetch_map: function () {
        if (GC.tileset_map.tiles && GC.tileset_map.tiles.length > 0) { return; }

        GC.preloader.register(1, GC.overworld.drawn === undefined);
        fetch(abspath_prefix + GC.options.tileset_map_path).then(function (res) {
            res.json().then(function (file_contents) {
                GC.tileset_map = file_contents;
                GC.events.trigger("tilesetMapReady", GC.tileset_map);
                GC.preloader.task_done();
                
            });
        });
    },

    tile_by_id: function (sorted_index) {
        return GC.tileset_map.tiles[GC.tileset_map.sorted_indexes[sorted_index]];
    }
}

GC.tileset_map_get = function (sorted_index = false, gap_tolerance = 0) {

    let final_sorted_index = (sorted_index !== false) ? sorted_index : Math.round(Math.random() * GC.tileset_map.tiles.length);

    if (sorted_index !== false) {
        let gap = Math.round(Math.random() * gap_tolerance);
        if (Math.random() > 0.5) {
            gap *= -1;
        }
        final_sorted_index += gap;
    }

    if (final_sorted_index < 0) { final_sorted_index = 0 }
    if (final_sorted_index >= GC.tileset_map.sorted_indexes.length) { final_sorted_index = GC.tileset_map.sorted_indexes.length - 1 }

    return GC.tileset_parser.tile_by_id(final_sorted_index);

}

window.addEventListener("load", function () {
    GC.events.add("optionsFetched", function () {
        GC.tileset_parser.init();
    });
});