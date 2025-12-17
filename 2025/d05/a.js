import fs from "fs";
import { dirname } from "path";
import { fileURLToPath } from "url";

var ranges = [];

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
	for (var line of lines) {
		if (line.includes("-")) {
			ranges.push(SetRange(line));
		} else if (line !== "") {
			if (CheckRange(line)) {
				console.log("valid", line);
				valid++;
			}
		}
	}
	console.log(">>", valid);
}

function SetRange(range) {
	const [start, end] = range.split("-").map(Number);
	return [start, end];
}

function CheckRange(id) {
	id = Number(id);
	for (var range of ranges) {
		if (id >= range[0] && id <= range[1]) {
			return true;
		}
	}
	return false;
}
