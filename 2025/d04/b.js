import fs from "fs";
import { dirname } from "path";
import { fileURLToPath } from "url";
import Map from "../../inc/Map.class.js";

const __dirname = fileURLToPath(dirname(import.meta.url));
var datafile = __dirname + "/input.txt";

const map = new Map(datafile);
map.print("Original");
Go();
// const __dirname = fileURLToPath(dirname(import.meta.url));
// var datafile = __dirname + "/test.txt";
// console.log("\n---\n", datafile);
// fs.readFile(datafile, "utf8", (err, contents) => {
// 	Go(contents);
// });

function Go() {
	map.duplicate("output");
	const dirs = [
		[-1, -1],
		[-1, 0],
		[-1, 1],
		[0, -1],
		[0, 1],
		[1, -1],
		[1, 0],
		[1, 1],
	];
	let round = 0;
	let total = 0;
	do {
		for (var x = 0; x < map.width; x++) {
			for (var y = 0; y < map.height; y++) {
				if (map.get([x, y]) == "@") {
					const neighbors = [];
					for (const dir of dirs) {
						if (map.Look([x, y], dir) == "@") {
							neighbors.push(map.Look([x, y], dir));
						}
					}
					if (neighbors.length < 4) {
						console.log(x, y);
						map.set([x, y], "x", "output");
					}
				}
			}
		}
		map.print("Output", "output");
		var removed = map.findAll("x", "output").length;
		total += removed;
		map.replaceChar("x", ".", "output");
		map.reset("output");
		round++;
		map.print("Output-" + round);
	} while (removed > 0);
	console.log(">>", total);
}
