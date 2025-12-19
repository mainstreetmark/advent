import fs from "fs";
import { dirname } from "path";
import { fileURLToPath } from "url";
import Map from "../../inc/Map.class.js";

const __dirname = fileURLToPath(dirname(import.meta.url));
var datafile = __dirname + "/input.txt";

var splits = 1;

const map = new Map(datafile);
const counts = new Map(map.width, map.height, 0);

map.print("Original");
Go();
map.print("Final");
counts.print("Counts");
console.log(">>", splits);

function Go() {
	var start = map.data[0].indexOf("S");
	console.log("start", start);
	var coord = [map.height - 1];

	for (var row = map.height; row > 0; row -= 2) {
		Count(row);
	}
	// Beam(coord);
}

function Count(row) {
	for (var col = 0; col < map.width; col++) {
		if (map.get([row, col]) == "^") {
			var count = 0;
			count += GetDown([row, col - 1]);
			count += GetDown([row, col + 1]);
			counts.set([row, col], count);
		}
	}
}

function GetDown(coord) {
	if (coord[0] >= map.height - 2) return 1;
	for (var row = coord[0] + 1; row < map.height; row++) {
		var at = map.get([row, coord[1]]);
		if (at == "^") {
			return counts.get([row, coord[1]]);
		}
	}
	return 1;
}

function Beam(coord) {
	var at = map.get(coord);
	if (splits % 100000000 == 0) {
		console.log("coord", splits, coord, at);
	}
	// map.print("Beam" + coord.join(","));
	switch (at) {
		case "S":
		case ".":
		case "|":
			map.set(coord, "|");
			Beam([coord[0] + 1, coord[1]]);
			break;
		case "^":
			splits++;
			map.set([coord[0], coord[1] - 1], "|");
			map.set([coord[0], coord[1] + 1], "|");
			Beam([coord[0] + 1, coord[1] - 1]);
			Beam([coord[0] + 1, coord[1] + 1]);
			break;
	}
}
