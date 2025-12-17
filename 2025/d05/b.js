import fs from "fs";
import { dirname } from "path";
import { fileURLToPath } from "url";

import { bar } from "../../inc/functions.js";

var ranges = {};

const __dirname = fileURLToPath(dirname(import.meta.url));
var datafile = __dirname + "/input.txt";
console.log("\n---\n", datafile);
fs.readFile(datafile, "utf8", (err, contents) => {
	Go(contents);
});

function Go(contents) {
	let valid = 0;
	const lines = contents.trim().split("\n");
	console.log(lines);
	var count = 0;
	for (var line of lines) {
		bar(count, lines.length);
		if (line.includes("-")) {
			SetRange(line);
		}
	}
	// sort the ranges object by key:
	var sorted_keys = Object.keys(ranges).sort((a, b) => a - b);
	console.log(sorted_keys);

	var valids = 0;
	var state = 0;
	var _start = 0;

	// var overlaps = [];
	// for (var k = 0; k < sorted_keys.length; k++) {
	// 	var key = sorted_keys[k];
	// 	var val = ranges[key];
	// 	// console.log(val);
	// 	if (val.length == 1) {
	// 		continue;
	// 	} else {
	// 		overlaps.push(val);
	// 	}
	// }
	// // unique the overlaps array:
	// overlaps = overlaps.filter((v, i, a) => a.indexOf(v) === i);
	// console.log(overlaps);

	for (var key of sorted_keys) {
		// console.log(state, key, ranges[key], _start);
		if (ranges[key].length > 1) {
			for (var c in ranges[key].split("")) {
				if (c == ">") {
					if (state == 0) _start = Number(key);
					state++;
				} else if (c == "<") {
					state--;
					if (state == 0) {
						valids += Number(key) - _start + 1;
					}
				}
			}
		} else if (ranges[key] == ">") {
			if (state == 0) _start = Number(key);
			state++;
		} else if (ranges[key] == "<") {
			state--;
			if (state == 0) {
				valids += Number(key) - _start + 1;
			}
		}
	}
	console.log(">>", valids);

	// console.log(">>", valid);
}

function SetRange(range) {
	const [start, end] = range.split("-").map(Number);
	// console.log(Object.keys(ranges));
	if (!ranges[start]) ranges[start] = "";
	if (!ranges[end]) ranges[end] = "";
	ranges[start] += ">";
	ranges[end] += "<";
}
