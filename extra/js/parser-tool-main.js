let log = document.querySelector("#log");
let lb_cnt = document.querySelector("#loadbar_cnt");
let lb = document.querySelector("#loadbar");

GC.events.add("tilesetMapReady", function (tsm) {

    let s_tsm = GC.tileset_parser.get_simplified_tileset_map();

    let dl_btn1 = document.querySelector("#download_tsm");
    dl_btn1.querySelector("button").removeAttribute("disabled");
    dl_btn1.setAttribute("download", "tileset_map.json");

    let data = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(s_tsm));
    dl_btn1.setAttribute("href",data);
});

document.querySelector("#start_scan").onclick = function() {
    GC.tileset_parser.relations_module.start();
    this.setAttribute("disabled",true);
    lb_cnt.style.display = "block";
}

GC.events.add("newTileCompared", function(res) {
    let percent_exp = res.progress + "%";
    log.textContent = "Compared : " + res.a.id + " / " + res.b.id + " (" + res.result + ") - " + percent_exp;
    lb.style.width = percent_exp;
});

GC.events.add("allTilesCompared", function() {

    document.querySelector("#start_scan").removeAttribute("disabled");
    log.textContent = "Scan complete";
    lb_cnt.style.display = "";

    let s_tsm = GC.tileset_parser.get_simplified_tileset_map(true);

    let dl_btn2 = document.querySelector("#download_tsm_rel");
    dl_btn2.querySelector("button").removeAttribute("disabled");
    dl_btn2.setAttribute("download", "tileset_map.json");

    let data = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(s_tsm));
    dl_btn2.setAttribute("href",data);

});