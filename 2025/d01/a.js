import fs from "fs";
import { dirname } from "path";
import { fileURLToPath } from "url";

var dial = 50;
var count = 0;

const __dirname = fileURLToPath(dirname(import.meta.url));
var datafile = __dirname + "/input.txt";
console.log("\n---\n", datafile);
fs.readFile(datafile, "utf8", (err, contents) => {
	Go(contents);
});

function Go(contents) {
	const lines = contents.trim().split("\n");
	console.log(lines);
	for (var line of lines) {
		var dir = line[0] == "L" ? -1 : 1;
		var dist = parseInt(line.slice(1));

		for (var i = 0; i < dist; i++) {
			dial += dir;
			// console.log("   ", dial);
			if (dial == 0) {
				count++;
				console.log(" ^");
			} else if (dial == 100) {
				count++;
				console.log(" V");
			}
			if (dial < 0) dial += 100;
			if (dial > 100) dial -= 100;
		}
		console.log(line, dial, dir, dist, "=", dial, "\t", count);
		// dial = (dial + dist + 100) % 100;
		// console.log(" ", line, dial);
		// if (dial == 0) count++;
	}
	console.log(">>", count);
}
