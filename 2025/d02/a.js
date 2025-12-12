import fs from "fs";
import { dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(dirname(import.meta.url));
var datafile = __dirname + "/input.txt";
console.log("\n---\n", datafile);
fs.readFile(datafile, "utf8", (err, contents) => {
	Go(contents);
});

var sum = 0;

function Go(contents) {
	const ranges = contents.trim().split(",");
	console.log(ranges);
	for (var range of ranges) {
		var [start, end] = range.split("-").map(Number);
		// console.log(range, start, end);
		for (var i = start; i <= end; i++) {
			if (CheckID(i)) {
				console.log("-->", i);
				sum += i;
			}
		}
	}
	console.log(">>", sum);
}

function CheckID(id) {
	id = String(id);
	var len = id.length;
	// console.log(id, len);
	var left = id.slice(0, len / 2);
	var right = id.slice(len / 2);
	// console.log(">>>", left, right);
	return left === right;
}
