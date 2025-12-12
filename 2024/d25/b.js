import fs from "fs";
import { dirname } from "path";
import { fileURLToPath } from "url";

import { transpose_array } from "../functions.js";

const __dirname = fileURLToPath(dirname(import.meta.url));
var datafile = __dirname + "/d25.txt";
console.log("\n---\n", datafile);
fs.readFile(datafile, "utf8", (err, contents) => {
	Go(contents);
});

var KEYS = [];
var LOCKS = [];

function ParseGrid(grid) {
	var xpose = transpose_array(grid);
	return xpose.map((r) => r.filter((c) => c == "#").length - 1);
}

function Go(contents) {
	const lines = contents.trim().split("\n");
	var l = lines.shift();
	var grid = [];
	while (l) {
		while (l) {
			if (l == "") break;
			grid.push(l.split(""));
			l = lines.shift();
		}
		if (grid[0][0] == "#") LOCKS.push(ParseGrid(grid));
		else KEYS.push(ParseGrid(grid));
		grid = [];
		l = lines.shift();
	}
	// console.log(LOCKS);
	// console.log(KEYS);

	let fits = 0;
	for (var lock of LOCKS) {
		for (var key of KEYS) {
			console.log(lock, "->", key);
			if (lock.every((v, i) => v + key[i] <= 5)) {
				console.log("fit", lock, key);
				fits++;
			}
		}
	}
	console.log(">>", fits);
}
