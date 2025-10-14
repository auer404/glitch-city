GC.overworld = {
    tiles: [],
    xy: [],
    columns: 0,
    rows: 0,
    tiles_set: 0,
    drawn: false,

    tile: function (x, y) {
        return this.tiles[this.xy[y][x]];
    },

    set_pattern: function (x, y, propagate = false, tile_id = GC.options.initial_tile_id, tolerance = GC.options.initial_gap_tolerance, start_tile_id = GC.options.initial_tile_id) {

        let ow_tile = GC.overworld.tile(x, y);

        if (ow_tile.uses) { return; }

        ow_tile.uses = GC.tileset_map_get(tile_id, tolerance);

        let start_tile;

        if (start_tile_id == tile_id) {
            start_tile = ow_tile.uses;
        } else {

            let updated_tolerance = GC.options.propagation_gap_tolerance;

            if (Math.random() * 100 <= GC.options.big_gap_probability) {
                updated_tolerance = GC.options.max_gap_tolerance;
            }

            start_tile = GC.tileset_map_get(start_tile_id, updated_tolerance);
        }

        if (Math.random() * 100 <= GC.options.block_probability) {
            ow_tile.block = true;
        }

        let next_id = start_tile.related[Math.floor(Math.random() * start_tile.related.length)];

        if (Math.random() * 100 <= GC.options.repeat_probability) {
            next_id = ow_tile.uses.id;
        }

        this.tiles_set++;

        if (propagate) {
            ow_tile.propagation_timeout = setTimeout(function () {
                for (n of ow_tile.neighbors) {
                    GC.overworld.set_pattern(n.x, n.y, true, next_id, 0, start_tile_id);
                }
            }.bind(this), 1);
        }
        GC.preloader.task_done();

        GC.events.trigger("overworldTileReady", ow_tile);

        if (this.tiles_set >= this.tiles.length) {
            GC.events.trigger("overworldReady", this);
        }

    },

    init: function () {

        if (this.tiles_set > 0) {
            for (let tile of this.tiles) {
                clearTimeout(tile.propagation_timeout);
            }
            this.tiles = [];
            this.tiles_set = 0;
        }

        this.columns = GC.options.tile_columns * GC.options.panel_columns;
        this.rows = GC.options.tile_rows * GC.options.panel_rows;

        GC.events.trigger("overworldSized", this);

        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.columns; x++) {

                let tile = {
                    x: x,
                    y: y,
                    uses: false,
                    block: false,
                    neighbors: []
                };

                this.tiles.push(tile);
                if (!this.xy[y]) {
                    this.xy[y] = [];
                }
                this.xy[y][x] = this.tiles.indexOf(tile);
            }
        }

        for (let tile of this.tiles) {

            let prev_x = (tile.x - 1 >= 0) ? tile.x - 1 : this.columns - 1;
            let prev_y = (tile.y - 1 >= 0) ? tile.y - 1 : this.rows - 1;
            let next_x = (tile.x + 1 < this.columns) ? tile.x + 1 : 0;
            let next_y = (tile.y + 1 < this.rows) ? tile.y + 1 : 0;

            tile.neighbors = [
                GC.overworld.tile(tile.x, prev_y),
                GC.overworld.tile(tile.x, next_y),
                GC.overworld.tile(prev_x, tile.y),
                GC.overworld.tile(next_x, tile.y)
            ];

        }

        GC.preloader.register(this.tiles.length, GC.game.ready === undefined);

        this.set_pattern(0, 0, true);
    }

};

window.addEventListener("load", function () {
    GC.events.add("tilesetMapReady", function () {
        GC.overworld.init();
    });
});