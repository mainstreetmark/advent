import fs from "fs";
import { dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(dirname(import.meta.url));
var datafile = __dirname + "/input.txt";
console.log("\n---\n", datafile);
fs.readFile(datafile, "utf8", (err, contents) => {
	Go(contents);
});

function Go(contents) {
	const lines = contents.trim().split("\n");
	console.log(lines);
	var sum = 0;
	for (var l of lines) {
		var jolts = l.split("").map(Number);
		console.log(jolts);
		var max = 0;
		for (var j = 0; j < jolts.length; j++) {
			for (var k = j + 1; k < jolts.length; k++) {
				var val = jolts[j] * 10 + jolts[k];
				if (val > max) {
					max = val;
				}
			}
		}
		console.log(max);
		sum += max;
	}
	console.log(">>", sum);
}
