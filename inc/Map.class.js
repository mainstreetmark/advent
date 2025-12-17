import fs from "fs";
import { dirname } from "path";
import { fileURLToPath } from "url";

import { Grid, Astar } from "fast-astar";

const _PATHCACHE = {};
const MAXCACHE = 10000;

export default class Map {
	width;
	height;
	dups = [];
	// North, East, South, West
	NEWS = [
		[-1, 0],
		[0, 1],
		[1, 0],
		[0, -1],
	];

	/**
	 *
	 * @param {String} arg1 Filename with a map
	 * 		  (Int) arg1 Width
	 * 		  (Array) Map, already read in as an array of lines
	 * @param {*} arg2
	 * @param {*} arg3
	 */
	constructor(arg1, arg2 = false, arg3 = ".") {
		if (Array.isArray(arg1)) {
			this.data = arg1
				.map((line) => line.split(""))
				.filter((l) => l.length);
			this.original = this.copy(this.data);
			this.width = this.data[0].length;
			this.height = this.data.length;
		} else if (typeof arg1 === "string") {
			const datafile = arg1;
			// const __dirname = fileURLToPath(dirname(import.meta.url));
			// var datafile = __dirname + "/" + filename;
			// console.log("\n---\n", datafile);

			this.data = fs
				.readFileSync(datafile, "utf8")
				.split("\n")
				.map((line) => line.split(""))
				.filter((l) => l.length);
			this.original = this.copy(this.data);
			this.width = this.data[0].length;
			this.height = this.data.length;
			console.log(`${datafile} loaded.`, this.width, this.height);
		} else {
			this.width = arg1;
			this.height = arg2;
			// this.data = Array(this.height).fill(Array(this.width).fill("."));
			this.data = Array(this.height)
				.fill()
				.map(() => Array(this.width).fill(arg3));

			this.original = this.copy(this.data);
		}
	}

	print(title = "", map = null) {
		var data = this.data;
		if (map) {
			data = this.dups[map];
		}
		if (title)
			console.log(
				`\n ${title.toUpperCase()}`,
				`\n${"-".repeat(this.width)}`
			);

		console.log(data.map((row) => row.join("")).join("\n"));
		console.log(" ");
	}
	// Draw a temporary marker at a specific location and print it.
	show([r, c], marker = "@") {
		var old = this.get([r, c]);
		this.set([r, c], marker);
		this.print(`${old} -> ${marker}`);
		this.set([r, c], old);
	}

	reset() {
		this.data = this.copy(this.original);
	}
	duplicate(new_name) {
		this.dups[new_name] = JSON.parse(JSON.stringify(this.original));
	}
	replaceMap(dup_name, new_name = null) {
		if (new_name) {
			this.dups[new_name] = JSON.parse(
				JSON.stringify(this.dups[dup_name])
			);
		} else {
			this.data = JSON.parse(JSON.stringify(this.dups[dup_name]));
		}
	}
	copy(data) {
		return JSON.parse(JSON.stringify(data));
	}
	add(coord1, coord2) {
		return [coord1[0] + coord2[0], coord1[1] + coord2[1]];
	}

	// Idenitify unique chars
	identifyChars(ignore = ["."]) {
		const out = [];
		for (let r = 0; r < this.height; r++) {
			for (let c = 0; c < this.width; c++) {
				if (
					this.data[r][c] &&
					!ignore.includes(this.data[r][c]) &&
					!out.includes(this.data[r][c])
				) {
					out.push(this.data[r][c]);
				}
			}
		}
		return out;
	}

	replaceChar(char, new_char, map = null) {
		var data = this.data;
		if (map) {
			data = this.dups[map];
		}
		for (let r = 0; r < this.height; r++) {
			for (let c = 0; c < this.width; c++) {
				if (data[r][c] === char) {
					data[r][c] = new_char;
				}
			}
		}
	}

	// Return the coordinates of the first occurrance of a char
	find(char) {
		const out = [];
		for (let r = 0; r < this.height; r++) {
			for (let c = 0; c < this.width; c++) {
				if (this.data[r][c] === char) {
					return [r, c];
				}
			}
		}
		return out;
	}

	// Returns an array of coordinates of all occurrances of a char (or array of chars);
	findAll(chars, map = null) {
		var data = this.data;
		if (map) {
			data = this.dups[map];
		}
		if (typeof chars == "string") chars = [chars];
		const out = [];
		for (var char of chars) {
			for (let r = 0; r < this.height; r++) {
				for (let c = 0; c < this.width; c++) {
					if (data[r][c] === char) {
						out.push([r, c]);
					}
				}
			}
		}
		return out;
	}

	// Set a value at a given coordinate
	set([r, c], char, map = null) {
		var data = this.data;
		if (map) {
			data = this.dups[map];
		}
		if (r >= 0 && r < this.height && c >= 0 && c < this.width) {
			// console.log("\tSet>", r, c, char);
			data[r][c] = char;
			return true;
		}
		return false;
	}
	// Get a value at a given coordinate
	get([r, c]) {
		if (r >= 0 && r < this.height && c >= 0 && c < this.width) {
			return this.data[r][c];
		}
		return null;
	}

	// Return a spot offset by the given delta
	Go(spot, delta) {
		return [spot[0] + delta[0], spot[1] + delta[1]];
	}
	// Return character at a spot, with this delta
	Look(spot, delta, mul = 1) {
		return this.get(this.Go(spot, [delta[0] * mul, delta[1] * mul]));
	}
	// Move an item on a map from..to
	Move(from, to, empty = ".") {
		this.set(to, this.get(from));
		this.set(from, ".");
	}

	// Helper method to calculate Manhattan distance heuristic
	manhattan(pos1, pos2) {
		return Math.abs(pos1[0] - pos2[0]) + Math.abs(pos1[1] - pos2[1]);
	}

	// A* pathfinding implementation
	//   https://www.npmjs.com/package/fast-astar
	Path(from, to, obstacles = ["#"]) {
		var out = false;
		var key = `[${obstacles.join(",")}]${from.join(",")}->${to.join(",")}`;
		// console.log("key", key);
		if (_PATHCACHE[key]) {
			// console.log("cache hit", key);
			return JSON.parse(_PATHCACHE[key]);
		}

		let grid = new Grid({
			col: this.height, // col
			row: this.width, // row
			render: function () {
				// Optional, this method is triggered when the grid point changes
				// console.log(this);
			},
		});

		var walls = this.findAll(obstacles);
		for (var wall of walls) {
			grid.set(wall, "value", 1);
		}
		// console.log(walls.length);

		var astar = new Astar(grid);
		var path = astar.search(from, to, { rightAngle: true });
		if (path) out = path.slice(1);
		if (Object.keys(_PATHCACHE).length > MAXCACHE) {
			delete _PATHCACHE[Object.keys(_PATHCACHE)[0]];
		}
		_PATHCACHE[key] = JSON.stringify(out);
		return out;
	}

	printcache() {
		console.log(Object.keys(_PATHCACHE).length);
	}
}
