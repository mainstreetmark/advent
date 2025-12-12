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
		console.log(" ");
		console.log(":", range, start, end);
		for (var i = start; i <= end; i++) {
			// console.log("=", i, String(i).length);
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
	for (var l = 1; l <= len / 2; l++) {
		var left = id.slice(0, l);
		var chunks = chunk(String(id), l);
		if (chunks.every((element) => element === chunks[0])) {
			return true;
		}
	}
}

function chunk(str, size) {
	const chunks = [];
	for (let i = 0; i < str.length; i += size) {
		chunks.push(str.slice(i, i + size));
	}
	return chunks;
}

function every_element_equal(arr) {
	return arr.every((element) => element === arr[0]);
}
