import fs from "fs";
import { dirname } from "path";
import { fileURLToPath } from "url";

import { transpose_array } from "../../inc/functions.js";

const __dirname = fileURLToPath(dirname(import.meta.url));
var datafile = __dirname + "/input.txt";
console.log("\n---\n", datafile);
fs.readFile(datafile, "utf8", (err, contents) => {
	Go(contents);
});

function Go(contents) {
	let total = 0;
	let grid = [];
	const lines = contents.trim().split("\n");
	for (var line of lines) {
		const row = line.trim().split(/\s+/);
		grid.push(row);
		// console.log(row);
	}
	grid = transpose_array(grid);
	console.log(grid);
	for (var row of grid) {
		var op = row.pop();
		var value = Number(row.shift());
		for (var val of row) {
			switch (op) {
				case "*":
					value *= Number(val);
					break;
				case "+":
					value += Number(val);
					break;
			}
		}
		console.log(value);
		total += value;
	}
	console.log(">>", total);
}
