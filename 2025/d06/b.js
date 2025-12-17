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
	let length = 0;
	const lines = contents.trim().split("\n");
	for (var line of lines) {
		grid.push(line);
		length = Math.max(length, line.length);
	}
	console.log(grid, length);
	let vals = [];
	for (var i = length; i >= 0; i--) {
		let val = [];
		let op = "";
		for (var j = 0; j < grid.length; j++) {
			if (grid[j][i] == "*" || grid[j][i] == "+") {
				// console.log("skip", grid[j][i]);
				op = grid[j][i];
			} else if (grid[j][i] == " ") {
				continue;
			} else {
				val.push(Number(grid[j][i]));
			}
		}
		// filter out NaN from vals
		val = val.filter((val) => !isNaN(val));
		val = val.join("");
		vals.push(val);
		console.log(val, op);
		if (op) {
			vals = vals.filter((val) => val != "").map(Number);
			let sum = 0;
			switch (op) {
				case "*":
					sum = vals.reduce((a, b) => a * b, 1);
					break;
				case "+":
					sum = vals.reduce((a, b) => a + b, 0);
					break;
			}
			console.log(vals, sum);
			total += sum;
			vals = [];
		}
	}
	console.log(">>", total);
}
