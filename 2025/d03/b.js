import fs from "fs";
import { dirname } from "path";
import { fileURLToPath } from "url";
import { bar } from "../../inc/functions.js";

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
	for (var ln = 0; ln < lines.length; ln++) {
		var line = lines[ln];
		bar(ln, lines.length);
		var jolts = line.split("").map(Number);
		// console.log(jolts);
		var max = 0;
		// var digits = Array(12).fill(0);
		for (var j = 0; j < jolts.length; j++) {
			var max_digit = Number(String(max)[0]);
			if (jolts[j] < max_digit) continue;
			for (var k = j + 1; k < jolts.length; k++) {
				for (var l = k + 1; l < jolts.length; l++) {
					for (var m = l + 1; m < jolts.length; m++) {
						for (var n = m + 1; n < jolts.length; n++) {
							for (var o = n + 1; o < jolts.length; o++) {
								for (var p = o + 1; p < jolts.length; p++) {
									for (var q = p + 1; q < jolts.length; q++) {
										for (
											var r = q + 1;
											r < jolts.length;
											r++
										) {
											for (
												var s = r + 1;
												s < jolts.length;
												s++
											) {
												for (
													var t = s + 1;
													t < jolts.length;
													t++
												) {
													for (
														var u = t + 1;
														u < jolts.length;
														u++
													) {
														var val =
															jolts[j] *
																10 ** 11 +
															jolts[k] *
																10 ** 10 +
															jolts[l] * 10 ** 9 +
															jolts[m] * 10 ** 8 +
															jolts[n] * 10 ** 7 +
															jolts[o] * 10 ** 6 +
															jolts[p] * 10 ** 5 +
															jolts[q] * 10 ** 4 +
															jolts[r] * 10 ** 3 +
															jolts[s] * 10 ** 2 +
															jolts[t] * 10 ** 1 +
															jolts[u] * 10 ** 0;
														if (val > max) {
															max = val;
														}
													}
												}
											}
										}
									}
								}
							}
						}
					}
				}
			}
		}
		// console.log(max);
		sum += max;
	}
	console.log(">>", sum);
	console.log(10 ** 0);
}
