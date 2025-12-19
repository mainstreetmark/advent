import fs from "fs";
import { dirname } from "path";
import { fileURLToPath } from "url";

import { Grid, Astar } from "fast-astar";

/**
 * Cache for pathfinding results to improve performance
 * @type {Object<string, string>}
 */
const _PATHCACHE = {};

/**
 * Maximum number of cached paths before evicting oldest entries
 * @type {number}
 */
const MAXCACHE = 10000;

/**
 * Map class for working with 2D grid maps (commonly used for Advent of Code puzzles).
 * Supports loading from files, creating empty maps, pathfinding, and various grid operations.
 */
export default class Map {
	/** @type {number} Map width (number of columns) */
	width;
	/** @type {number} Map height (number of rows) */
	height;
	/** @type {Object<string, Array<Array<string>>>} Storage for duplicate maps */
	dups = [];
	/**
	 * Direction deltas for North, East, South, West movements
	 * @type {Array<Array<number>>}
	 */
	NEWS = [
		[-1, 0], // North
		[0, 1], // East
		[1, 0], // South
		[0, -1], // West
	];

	/**
	 * Creates a new Map instance. Can be initialized in three ways:
	 * 1. From an array of strings (each string is a row)
	 * 2. From a file path (reads and parses the file)
	 * 3. As an empty map with specified dimensions
	 *
	 * @param {string|number|Array<string>} arg1 - If string: file path; If number: width; If Array: map data as array of lines
	 * @param {number|boolean} [arg2=false] - If arg1 is number: height; otherwise unused
	 * @param {string} [arg3="."] - Fill character for empty maps (default: ".")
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

	/**
	 * Prints the map to the console
	 *
	 * @param {string} [title=""] - Optional title to display above the map
	 * @param {string} [map=null] - Optional name of duplicate map to print instead of main data
	 */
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

		// remove all cells from the map that equal 0 and repalce with space
		// data = data.map((row) => row.map((cell) => (cell == 0 ? " " : cell)));
		console.log(
			data
				.map((row) =>
					row.map((cell) => (cell == 0 ? " " : cell)).join("")
				)
				.join("\n")
		);
		console.log(" ");
	}
	/**
	 * Temporarily draws a marker at a specific location, prints the map, then restores the original value
	 *
	 * @param {Array<number>} [r, c] - Coordinates [row, column]
	 * @param {string} [marker="@"] - Character to temporarily place at the location
	 */
	show([r, c], marker = "@") {
		var old = this.get([r, c]);
		this.set([r, c], marker);
		this.print(`${old} -> ${marker}`);
		this.set([r, c], old);
	}

	/**
	 * Resets the map data to the original state
	 * @param {string} [map=null] - Optional name of duplicate map to reset instead of main data
	 */
	reset(map = null) {
		if (map) {
			this.data = this.copy(this.dups[map]);
		} else {
			this.data = this.copy(this.original);
		}
	}

	/**
	 * Creates a duplicate of the original map with a given name
	 *
	 * @param {string} new_name - Name to store the duplicate under
	 */
	duplicate(new_name) {
		this.dups[new_name] = JSON.parse(JSON.stringify(this.original));
	}

	/**
	 * Replaces either the main map or creates a new duplicate from an existing duplicate
	 *
	 * @param {string} dup_name - Name of the duplicate map to use as source
	 * @param {string} [new_name=null] - If provided, creates a new duplicate; otherwise replaces main data
	 */
	replaceMap(dup_name, new_name = null) {
		if (new_name) {
			this.dups[new_name] = JSON.parse(
				JSON.stringify(this.dups[dup_name])
			);
		} else {
			this.data = JSON.parse(JSON.stringify(this.dups[dup_name]));
		}
	}
	/**
	 * Deep copies an array using JSON serialization
	 *
	 * @param {Array} data - Data to copy
	 * @returns {Array} Deep copy of the data
	 */
	copy(data) {
		return JSON.parse(JSON.stringify(data));
	}

	/**
	 * Adds two coordinate pairs together
	 *
	 * @param {Array<number>} coord1 - First coordinate [row, col]
	 * @param {Array<number>} coord2 - Second coordinate [row, col]
	 * @returns {Array<number>} Sum of the coordinates [row1+row2, col1+col2]
	 */
	add(coord1, coord2) {
		return [coord1[0] + coord2[0], coord1[1] + coord2[1]];
	}

	/**
	 * Identifies all unique characters in the map, excluding specified characters
	 *
	 * @param {Array<string>} [ignore=["."]] - Characters to ignore when identifying unique chars
	 * @returns {Array<string>} Array of unique characters found in the map
	 */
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

	/**
	 * Replaces all occurrences of a character with a new character
	 *
	 * @param {string} char - Character to replace
	 * @param {string} new_char - Character to replace with
	 * @param {string} [map=null] - Optional name of duplicate map to modify instead of main data
	 */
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

	/**
	 * Finds the coordinates of the first occurrence of a character
	 *
	 * @param {string} char - Character to search for
	 * @returns {Array<number>|Array} Coordinates [row, col] of first occurrence, or empty array if not found
	 */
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

	/**
	 * Returns an array of coordinates for all occurrences of a character or characters
	 *
	 * @param {string|Array<string>} chars - Character(s) to search for
	 * @param {string} [map=null] - Optional name of duplicate map to search instead of main data
	 * @returns {Array<Array<number>>} Array of coordinates [row, col] for all matches
	 */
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

	/**
	 * Sets a value at a given coordinate
	 *
	 * @param {Array<number>} [r, c] - Coordinates [row, column]
	 * @param {string} char - Character to set at the location
	 * @param {string} [map=null] - Optional name of duplicate map to modify instead of main data
	 * @returns {boolean} True if the coordinate was valid and set, false otherwise
	 */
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
	/**
	 * Gets the value at a given coordinate
	 *
	 * @param {Array<number>} [r, c] - Coordinates [row, column]
	 * @returns {string|null} Character at the location, or null if coordinates are out of bounds
	 */
	get([r, c]) {
		if (r >= 0 && r < this.height && c >= 0 && c < this.width) {
			return this.data[r][c];
		}
		return null;
	}

	/**
	 * Returns coordinates offset by a given delta
	 *
	 * @param {Array<number>} spot - Starting coordinates [row, col]
	 * @param {Array<number>} delta - Offset to apply [deltaRow, deltaCol]
	 * @returns {Array<number>} New coordinates [row + deltaRow, col + deltaCol]
	 */
	Go(spot, delta) {
		return [spot[0] + delta[0], spot[1] + delta[1]];
	}

	/**
	 * Returns the character at a location offset by a delta (optionally multiplied)
	 *
	 * @param {Array<number>} spot - Starting coordinates [row, col]
	 * @param {Array<number>} delta - Direction delta [deltaRow, deltaCol]
	 * @param {number} [mul=1] - Multiplier for the delta
	 * @returns {string|null} Character at the offset location, or null if out of bounds
	 */
	Look(spot, delta, mul = 1) {
		return this.get(this.Go(spot, [delta[0] * mul, delta[1] * mul]));
	}

	/**
	 * Moves a character from one location to another, leaving the original location empty
	 *
	 * @param {Array<number>} from - Source coordinates [row, col]
	 * @param {Array<number>} to - Destination coordinates [row, col]
	 * @param {string} [empty="."] - Character to place at the source location
	 */
	Move(from, to, empty = ".") {
		this.set(to, this.get(from));
		this.set(from, ".");
	}

	/**
	 * Calculates Manhattan distance (L1 norm) between two positions
	 *
	 * @param {Array<number>} pos1 - First position [row, col]
	 * @param {Array<number>} pos2 - Second position [row, col]
	 * @returns {number} Manhattan distance between the two positions
	 */
	manhattan(pos1, pos2) {
		return Math.abs(pos1[0] - pos2[0]) + Math.abs(pos1[1] - pos2[1]);
	}

	/**
	 * Finds a path between two points using A* pathfinding algorithm.
	 * Results are cached for performance. Uses the fast-astar library.
	 *
	 * @param {Array<number>} from - Starting coordinates [row, col]
	 * @param {Array<number>} to - Destination coordinates [row, col]
	 * @param {Array<string>} [obstacles=["#"]] - Characters that block movement
	 * @returns {Array<Array<number>>|false} Array of coordinates representing the path (excluding start), or false if no path found
	 * @see https://www.npmjs.com/package/fast-astar
	 */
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

	/**
	 * Prints the number of cached paths (for debugging)
	 */
	printcache() {
		console.log(Object.keys(_PATHCACHE).length);
	}
}
