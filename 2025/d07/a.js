import fs from "fs";
import { dirname } from "path";
import { fileURLToPath } from "url";
import Map from "../../inc/Map.class.js";

const __dirname = fileURLToPath(dirname(import.meta.url));
var datafile = __dirname + "/input.txt";

var splits = 0;

const map = new Map(datafile);
map.print("Original");
Go();
map.print("Final");
console.log(">>", splits);

function Go() {
	var start = map.data[0].indexOf("S");
	console.log("start", start);
	var coord = [0, start];
	console.log("coord", coord);
	for (var i = 0; i < map.height; i++) {
		Beam(i);
		// map.print("After " + i);
	}
}

function Beam(row) {
	for (var i = 0; i < map.width; i++) {
		var at = map.get([row, i]);
		switch (at) {
			case "S":
			case "|":
				if (map.get([row + 1, i]) == "^") {
					map.set([row + 1, i - 1], "|");
					map.set([row + 1, i + 1], "|");
					splits++;
				} else {
					map.set([row + 1, i], "|");
				}
				break;
			// case "^":
			// 	map.set([row + 1, i - 1], "|");
			// 	map.set([row + 1, i + 1], "|");
			// 	break;
		}
	}
}
